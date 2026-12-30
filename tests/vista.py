"""World-space ridges, grass recovery, waves and Nile behaviour in WebGL 2."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(browser,port,quality,hz,mobile):
    p=browser.new_page(viewport={'width':420 if mobile else 880,'height':751 if mobile else 496},
        has_touch=mobile,is_mobile=mobile,locale='ko-KR',service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:190]) if m.type=='error' and 'resource' not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    p.route("https://fonts.**",lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=1&q={quality}')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT.replace('1000/30',f'1000/{hz}'))
    run("""rate=>{
      const g=G.Game,P=g.P,s=g.S(),W=g.W(),R=G.R,q=G.Vista.soil,A=G.RiverLife;
      const snap=()=>{
        let size=photo().length;
        if(size<8700||R.gl.getError())throw Error("WebGL frame failed");
        return size;
      };
      const at=(x,z)=>{
        const ix=Math.floor(x*4.5)-q.startX,iz=Math.floor(z*4.5)-q.startZ;
        if(ix<0||ix>=64||iz<0||iz>=64)return -1;
        return q.a[(ix+iz*64)*3+2];
      };
      const sim=(seconds,k)=>stepFrames(Math.round(rate*seconds),k);
      s.q.goshen=1;
      Object.assign(window,{g,P,s,W,R,q,A,snap,at,sim});
    }""",hz)
    grass=run("""()=>{
      gotoPoint(157,102,-1.6);sim(.58);
      let x=P.x,z=P.z;
      const start=at(x,z),light=q.wind[2],on=g.scene.grass.on,air=g.scene.air;
      snap();
      sim(.82,-1);
      const press=at(x,z);
      const end=at(P.x,P.z);
      snap();
      sim(1.8);
      const back=at(x,z);
      const travel=Math.hypot(P.x-x,P.z-z),breeze=q.wind[2]-light;
      gotoPoint(142,-69,.75);sim(.16);
      const old=at(x,z);
      const remote=q.a.every(Number.isFinite)&&q.wind.every(Number.isFinite);
      const re=at(P.x,P.z);
      return {on,start,press,end,back,travel,breeze,air,remote,old,re,count:q.uploads,pixels:q.img.length};
    }""")
    print(quality,hz,'meadow',grass,flush=True)
    assert grass['air']>.2 and grass['breeze']>1 and grass['remote']
    assert grass['on']==(quality!='low')
    if grass['on']:
        assert grass['pixels']==16384 and grass['count']>=2
        assert min(grass['start'],grass['end'],grass['re'])>.325
        assert grass['start']>grass['press']>grass['back']>=0
        assert grass['old']==-1 and grass['travel']>1.2
    river=run("""()=>{
      gotoPoint(-70,47,1.04);sim(.82);
      let b=W.nileBoats[1],y=W.water.level;
      const a=Array.from(b.m);
      // Keep the test stage constant through Nile.update's interpolation.
      const base=W.water._b;
      W.water._b=base+.23;W.water.level=y+.23;
      sim(.064);snap();
      let rise=b.m[13]-a[13];
      W.water._b=base;W.water.level=y;
      const dots=Array.from(A.hull);
      const nl=W.nileBoats.length;
      const x=-94.821,z=-20;
      gotoPoint(x,z);
      sim(.83);
      const swim=!!P.swim;
      const rings=A.count;
      snap();
      gotoPoint(x+17,z,1.58);
      sim(2.1);
      const away=Array.from(A.anims.slice(0,A.count*4)).filter((v,j)=>j%4===0&&Math.abs(v-x)<1);
      return {rise,rings,nl,swim,away,dots,lite:R.waterLite};
    }""")
    print(quality,'river',river,flush=True)
    assert .18<river['rise']<.281 and river['swim'] and river['rings']>=1 and river['nl']==3
    assert abs(river['dots'][1]-30)<.01 and not river['away']
    assert bool(river['lite'])==(mobile and quality!='high')
    for sp in ['hippo','croc']:
        run("""sp=>{
          // Stay at the same spot so every sample has identical depth.
          G.Combat.mind=()=>null;G.Combat.sense=()=>0;
          g.ENT.wild.length=0;
          const a=window.beast=G.Combat.spawn(sp,-94.821,-20);
          a.st='idle';a.t=35;a.face=.12;a.river={phase:0};
        }""",sp)
        p.wait_for_function("!beast.mesh.wait")
        result=run("""rate=>{
          const a=beast,wl=W.water.level;
          let surface=-10,low=0,fast=0,old,blink=0,pulse=0,hidden=0,bone=0;
          for(let i=0;i<rate*14;i++){
            stepFrames(1);
            const w=a.river;
            if(!w||a.st!=='idle'||!a.rig.bones.every(Number.isFinite))throw Error('invalid rig');
            if(i)fast=Math.max(fast,Math.abs(a.y-old)*rate);
            old=a.y;
            surface=Math.max(surface,a.y-wl);
            low=Math.min(low,a.y-W.heightAt(a.x,a.z));
            if(w.hidden>.9)hidden++;
            blink=Math.max(blink,w.ears);
            bone=Math.max(bone,Math.abs(a.rig.world[13][13]-a.rig.world[14][13]));
            if(A.count>7)throw Error('pulse overflow');
            if(i===rate*10||i===rate*7)snap();
            pulse=Math.max(pulse,A.count);
          }
          return {surface,fast,low,blink,hidden,pulse,bone,air:a.river.air};
        }""",hz)
        print(quality,sp,result,flush=True)
        assert result['fast']<2 and result['low']>-.001 and 0<result['pulse']<=7
        if sp=='hippo':
            assert -1.28<result['surface']<-1.12 and result['hidden']>hz and result['blink']>.96
        else:
            assert -.36<result['surface']<-.19
    assert run("""()=>{
      const ep=g.EP();
      s.step='p_dream';s.done=false;ep._dbg.dream.dreamField(s,g);sim(4.05);
      snap();
      return G.DW.on()&&g.scene.air===0&&A.hull[0]===0;
    }""")
    assert not errors,errors[:3]
    p.close()

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        browser.new_page()
        for args in [('high',60,False),('mid',30,True),('low',24,True)]:
            check(browser,server.server_port,*args)
        browser.close()
        server.shutdown()
