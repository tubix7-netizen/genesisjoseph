"""The five lands across the sea: Haran, Midian, Kush, Byblos and Caphtor float 64 m above the map of Egypt.
Everything there must belong to that land: people, beasts, the action button, the goal arrow, walking speed, words.
"""
import re
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

ROOT=Path(__file__).resolve().parents[1]
BOOT="""(at)=>{
 const g=G.Game,P=g.P,U=G.UI,E=g.EP(),i=g.INPUT,Ls=G.Lands;
 G.Title.solo=0;E.start.step='p_wake';g.start('joseph',false);
 G.R.render=()=>{};
 const s=()=>g.S();window.said=[];
 U.say=(a,b)=>{for(const l of a)if(l.t)said.push([l.n||'',l.t]);const c=a[a.length-1]?.choices;if(c){said.push(['+',c.map(q=>q.t).join(' / ')]);c[0].then?.();}b?.()};
 U.narr=(a,b)=>b?.();U.fade=(mid,end)=>{mid?.();end?.()};U.minigame=(k,o,cb)=>cb?.(true);
 let t=performance.now();
 const sim=(n=6,x=0,y=0)=>{i.mx=x;i.my=y;while(n-->0){g.frame(t+=1000/30);if(G.Cine.on)G.Cine.skipAll();}i.mx=i.my=0;};
 s().step=at;s().time=10;s().q.riding=0;if(at==='j_end'){s().done=1;s().q.goshen=1;}sim(6);
 const KEYS=Ls.list.map(l=>l.key).concat('byblos','kaftor'),mod={byblos:'Byblos',kaftor:'Caphtor'};
 const go=k=>{const f=s().flags;for(const q of KEYS)f[mod[q]?q:'land_'+q]=0;
  let st;if(mod[k]){f[k]=1;st=G[mod[k]].stage();}else{const L=Ls.list.find(l=>l.key===k);L.go(true);st=L.stage();}
  s().time=10;g.teleport(st.x,st.z+(mod[k]?10:6),0);P.y=P.airTop=G.ground(P.x,P.z);sim(45);return st;};
 const home=()=>{for(const q of KEYS)s().flags[mod[q]?q:'land_'+q]=0;g.teleport(-100,-60,0);sim(6);};
 const speed=(x,z)=>{g.teleport(x,z,0);P.y=P.airTop=G.ground(x,z);G.Stride.wade=0;sim(10);g.CAM.yaw=0;sim(24,0,1);const a=P.x,b=P.z;sim(24,0,1);return +(Math.hypot(P.x-a,P.z-b)/.8).toFixed(2);};
 const offers=st=>{const r0=Array.prototype.sort,out={};let cap=null;
  Array.prototype.sort=function(f){if(this.length&&this[0]&&this[0].label!==undefined&&this[0].d!==undefined)cap=this.slice();return r0.call(this,f);};
  try{for(let x=-44;x<=44;x+=4)for(let z=-40;z<=44;z+=4){const f=E.floor(st.x+x,st.z+z,s());if(typeof f!=='number')continue;cap=null;P.x=st.x+x;P.z=st.z+z;P.y=P.airTop=f;P.vx=P.vz=0;sim(1);if(cap)for(const c of cap)if(!c.npc)out[c.key||c.label]=[x,z];}}
  finally{Array.prototype.sort=r0;}return out;};
 const look=()=>{const N=g.ENT.npcs,o={people:0,beasts:0,egypt:[],sunk:[]};for(const id in N){const n=N[id];if(!n.vis)continue;n.d.animal?o.beasts++:o.people++;if(!n.d.far)o.egypt.push(id);if(n.d.animal&&Math.abs(n.y-G.ground(n.x,n.z))>.6)o.sunk.push([id,n.y,G.ground(n.x,n.z)]);}return o;};
 const talk=id=>{said.length=0;G.Life.talk(id);sim(4);if(U.busy())U.closePanel();return said.slice();};
 Object.assign(window,{g,G,E,P,s,sim,go,home,speed,offers,look,talk,KEYS,Ls});
 return KEYS;
}"""
MINE=re.compile(r'^(hr|ku|md|by|kf|sn|pu|sg|sq|land)|^(lift|throw|jarDrink|drop:)')
KIN=re.compile(r'아버지 야곱|야곱의 아들|이모|라헬의 아들|어머니')
DROUGHT=re.compile(r'흉년|기근|가뭄|비가 안')

def texts():
    for f in ['land_haran','land_kush','land_midian','caphtor','byblos']:
        t=(ROOT/'js'/(f+'.js')).read_text(encoding='utf-8')
        bad=re.findall(r"n: *'요셉'[^}]{0,60}",t)
        assert not bad,(f,bad[:3])

def check(page,port,at):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Failed to load' not in e.text else None)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r=page.evaluate
    keys=r(BOOT,at)
    plain=r("home(),speed(-60,-110)")
    for k in keys:
        st=r('k=>go(k)',k)
        seen=r('look()')
        assert seen['people']>=4 and not seen['egypt'] and not seen['sunk'],(k,seen)
        tg=r("()=>{const t=g.target();return t&&[t.npc,g.npc(t.npc)?.d.far]}")
        assert tg is None or tg[1],(k,tg)
        found=r('st=>offers(st)',st)
        alien=[q for q in found if not MINE.match(q)]
        assert not alien,(k,{q:found[q] for q in alien})
        pts={'kush':[[25,10],[-10,10]],'kaftor':[[35,10],[0,10]]}.get(k,[[0,6],[14,10]])
        v=[r('p=>speed(p[0],p[1])',[st['x']+x,st['z']+z]) for x,z in pts]
        assert min(v)>plain*.9,(k,v,plain)
        if k in('kush','kaftor'):assert abs(v[0]-v[1])<.2,(k,v)
        print(at,k,seen['people'],'people',seen['beasts'],'beasts',v,sorted(found),flush=True)
        for who in r("()=>Object.keys(g.ENT.npcs).filter(id=>g.ENT.npcs[id].vis&&!g.ENT.npcs[id].d.animal)"):
            for n,t in r('id=>talk(id)',who):
                if at=='c5_farm':
                    assert not DROUGHT.search(t),(who,n,t)
                    assert not KIN.search(t),(who,n,t)
                assert n!='요셉',(who,t)
    # the planks of the landing at the Nile: he walks there, dry
    r("home()")
    dry=r("()=>{g.teleport(-100,-71,Math.PI/2);sim(6);P.y=P.airTop=E.floor(P.x,P.z,s())??P.y;sim(20);return [P.swim,+P.y.toFixed(2),g.W().water.level]}")
    assert not dry[0] and dry[1]>dry[2],dry
    assert not errors,errors

if __name__=='__main__':
    texts()
    handler=partial(QuietHandler,directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        for at in ['c5_farm','j_end']:
            page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
            page.set_default_timeout(60000)
            check(page,server.server_port,at)
            page.close()
        b.close()
        server.shutdown()
    print('PASS')
