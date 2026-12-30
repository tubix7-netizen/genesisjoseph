"""Check five real attack sequences, contact, interruption and escape."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      const virtual=window.pad0={mapping:'standard',connected:true,index:1,
        axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[null,virtual.connected?virtual:null]});""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT.replace("1000/30","1000/(window.hz||30)"))
    run("""()=>{
      const g=G.Game,P=g.P,s=g.S(),U=G.UI,J=G.Struggle,B=G.Motion._.B,C=G.Combat,L=pushOff;
      s.time=14.2;s.flags.dlcCanaan=1;U.help=()=>{};
      const hp=C.hero();hp.hp=hp.hpMax;
      const trigger=J.catch;
      J.catch=(a,q)=>{
        let ok=trigger(a,q);
        if(!ok)window.why=[Math.hypot(P.x-a.x,P.z-a.z),a.rc,Math.abs(g.W().heightAt(a.x,a.z)-P.y),a.sp,P.face,a.face,!!P.knock];
        return ok;
      };
      const prepare=([sp,rate,slant=0])=>{
        J.reset();C.wild().length=0;
        window.hz=rate;
        gotoPoint(...(slant?[205,108]:[140,92]));
        window.a=C.spawn(sp,P.x,P.z-2.37);
        Object.assign(a,{face:0,angry:true,st:'chase',alert:1});
        s.tools.staff=true;s.hand=sp==='lion'?'staff':null;
        P.stam=G.Vitals.cap||hp.stamMax;window.startStam=P.stam;
      };
      const status=()=>[a.sp,a.st,a.mv?.k,!!J.current,P.pst.act,P.knock?.brace,hp.hp,hp.hpMax,!!P.grounded,
        Math.hypot(P.x-a.x,P.z-a.z),U.busy(),P.x,P.z,P.y,a.y];
      const actor=()=>['head','handL','handR','footL','footR'].map(k=>{
        const m=P.rig.world[B[k]];return [m[12],m[13],m[14]];
      });
      const mm=()=>({v:[0,0,0,0,0],peak:[0,0,0,0,0],f:actor(),l:0,b:0,g:0,n:0,feet:0,first:100,t:0});
      const sample=()=>{
        stepFrames(1);
        const m=window.metrics,f=actor(),q=J.current;
        if(!a.rig.bones.every(Number.isFinite)||!f.flat().every(Number.isFinite))throw Error('invalid skeleton');
        m.n++;
        f.forEach((p,j)=>{
          const v=Math.hypot(...p.map((x,i)=>x-m.f[j][i]))*hz;
          if(v>m.v[j]){m.v[j]=v;m.peak[j]=m.t}
        });
        m.f=f;m.t+=1/hz;
        m.first=Math.min(m.first,100+P.stam-startStam);
        if(!q)return false;
        m.g=Math.max(m.g,q.gap||q.d);
        m.l=Math.max(m.l,q.t);
        if(q.t>.46&&q.release==null){
          if(a.sp==='lion'&&(!q.staff||!P.propM?.every(Number.isFinite)))throw Error("missing staff");
          for(const f0 of f.slice(3)){
            const off=f0[1]-g.W().heightAt(f0[0],f0[2]);
            m.feet=Math.max(m.feet,Math.abs(off-.073));
          }
        }
        return true;
      };
      const begin=()=>{
        let n=0;
        while(!J.current&&n++<hz*4)stepFrames(1);
        window.metrics=mm();
        return J.current&&P.knock?.brace&&!L.hidden&&a.st==='engaged'&&hp.hp===hp.hpMax?true:status();
      };
      const until=t=>{let n=0;while(J.current&&J.current.t<t&&n++<hz*5)sample()};
      const end=()=>{
        let n=0;while(J.current&&n++<hz*5)sample();
        const wary=a.wary,respite=J.respite;
        for(let i=0;i<hz*.25;i++)sample();
        const m=window.metrics;
        if(!L.hidden||P.knock||J.current||P.atk||P.downed||!J.cooldown||!respite||a.st==='engaged'||
           hp.hp!==hp.hpMax||!wary||!P.grounded)return status();
        return {...m,f:null,wary};
      };
      Object.assign(window,{g,P,s,U,J,C,L,status,prepare,sample,begin,end,until});
      stepFrames(30);
    }""")
    def start(sp,rate=30,slope=False):
        run("v=>prepare(v)",[sp,rate,slope])
        p.wait_for_function("!G.Beast.busy()")
        answer=run("begin()")
        assert answer is True, (sp,rate,answer,run("window.why"))
    for rate in [24,30,60,120]:
        for i,sp in enumerate(["wolf","lion","hyena","bear","leopard"]):
            start(sp,rate,rate==60)
            assert ('한 번 누르기' in p.locator('#pushOff').inner_text()) == (i==0 and rate==24)
            if i==0:
                # An early tap is buffered and counts once.
                p.locator("#pushOff").tap()
                assert run("J.current.pressed&&J.current.release==null")
            elif i==1:
                run("until(.8)")
                p.keyboard.press('e')
            elif i==2:
                run("until(.68);pad0.buttons[0].pressed=true;sample();pad0.buttons[0].pressed=false;sample()")
            elif i==3:
                run("until(.88);window.t=J.current.t;U.menu('journal');stepFrames(16)")
                assert run("U.busy()&&L.hidden&&J.current.t===t&&!J.press()")
                run("U.closePanel();sample();until(1.4)")
                p.keyboard.press("Space")
            else:
                run("until(1.1)")
            if i!=4:
                assert run("J.current.pressed")
            q=run("end()")
            assert isinstance(q,dict),q
            print(rate,sp,round(q['l'],2),q['first'],[round(v,2) for v in q['v']],[round(v,2) for v in q['peak']],round(q['feet'],3),flush=True)
            assert max(q['v']) < 9.25 and q['feet']<.065, q
            assert (q['l']>4 and q['first']<98 and q['wary']<2) if i==4 else (q['l']<2.5 and q['first']>=99 and q['wary']>2)
    start('lion')
    assert run("until(.6);gotoPoint(130,90);L.hidden&&!J.current&&!P.knock&&a.st!=='engaged'")
    start('leopard')
    assert run("until(.68);a.hp=0;sample();!P.knock&&!J.current&&L.hidden")
    start('bear')
    assert run("g.cineOn=true;sample();g.cineOn=false;!J.current&&!P.knock&&L.hidden")
    start('wolf')
    assert run("C.wild().length=0;sample();!J.current&&!P.knock&&L.hidden")
    assert run("""()=>{
      const attack={k:'bite',side:1,m:{pow:1}};
      a.hp=40;a.st='attack';C.wild().push(a);
      for(const [k,v] of Object.entries({dodgeT:.7,ride:{},staffGuard:true,swim:true,climb:true,downed:true,holdProp:'box',lock:true})){
        const v0=P[k];P[k]=v;
        if(J.catch(a,attack))return false;
        P[k]=v0;
      }
      return !J.current&&!P.knock&&L.hidden;
    }""")
    assert not errors, errors[:5]
    print('struggle input, recovery, break conditions and exclusions ok',flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(28000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
