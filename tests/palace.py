
"""Keep the siblings and Jacob on their story marks after dark, also on resume."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

PALACE="""()=>{
 const g=G.Game,E=g.EP(),Q=g.INPUT,P=g.P,s=g.S();
 s.step='g8_pharaoh';s.done=false;s.time=25.17;s.q.goshen=1;s.q.broShow=1;
 s.q.c8={judah:1,harness:1,five:1,phar1:1};
 gotoPoint(-28.8,-132.5);
 const check=(v,...a)=>{if(!v)throw Error(JSON.stringify(a))};
 const ready=()=>{
   const J=g.npc('jacob');
   for(let i=0;i<300;i++){
     stepFrames(1);
     check(!J.sleep&&!J.schedHidden&&!J._nh&&!J.walk&&Math.hypot(J.x+30,J.z+134)<.5,
       'palace overwritten',J.x,J.z,i,J._nh?.st);
   }
   check(g.questNeed('jacob')&&g.questNeed('benjamin2')&&J.vis&&g.ctx()?.key==='c8Dad',
     'night escort',g.ctx()?.key,g.S().time,J.vis);
 };
 E.steps.g8_pharaoh.enter(s,g,true);
 ready();g.save(true);g.start('joseph',false);ready();
 g.pressAction();stepFrames(24);
 const J=g.npc('jacob');
 let max=0;
 for(let i=0;i<2020&&!G.Cine.on;i++){
   const a=Math.atan2(-30-P.x,-164-P.z)-g.CAM.yaw,d=Math.hypot(J.x-P.x,J.z-P.z);
   const speed=d>3.22?0:d>2.7?.172:.295;
   Q.mx=Math.sin(a)*speed;
   const x=J.x,z=J.z;
   stepFrames(1,Math.cos(a)*speed);
   if(!G.Cine.on)max=Math.max(max,Math.hypot(x-J.x,z-J.z));
 }
 Q.mx=0;
 check(G.Cine.on&&g.S().q.c8.walk&&g.S().q.c8.walkEnd&&max<.14,'approach',max,P.x,P.z);
 return ['gate, night reload, walking audience',max];
}"""

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        p=browser.new_page(viewport={'width':420,'height':751},is_mobile=True,has_touch=True,locale='ko-KR',service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
          let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
        p.route("https://fonts.**",lambda r:r.abort())
        p.goto(f'http://127.0.0.1:{server.server_port}/?sw=0&mw=0')
        p.wait_for_selector('#eps:not(.wait) [data-start]')
        p.evaluate(BOOT)
        print(p.evaluate(PALACE),flush=True)
        assert not errors,errors
        browser.close()
        server.shutdown()
