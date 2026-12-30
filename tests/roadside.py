
"""The Shechem trunk, petting Kamang and handing control back at the first chapter."""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

BOOT="""()=>{
 const g=G.Game,i=g.INPUT,p=g.P,C=G.Cine,U=G.UI;
 G.Title.solo=0;g.EP().start.step='p_wake';g.start('joseph',false);
 G.R.render=()=>{};
 let t=performance.now();
 const s=g.S(),ep=g.EP(),W=g.W(),log=W.cols.find(c=>c.rail==='log');
 s.step='p_road';s.time=11;s.flags.opened=1;s.q.pr={};
 const sim=(n=5,mag=0,fps=30)=>{
   i.my=-mag;while(n-->0)g.frame(t+=1000/fps);i.my=0;
   if(!p.rig.bones.every(Number.isFinite))throw Error('pose');
   return g.ctx()?.key;
 };
 const go=(x,z,yaw=0)=>{g.teleport(x,z,Math.PI+yaw);g.CAM.yaw=yaw;g.snapCam();return sim(15)};
 const cross=(off,side,dist,m,fps)=>{
   const x=log.x+off*log.ca+side*dist*log.sa,z=log.z-off*log.sa+side*dist*log.ca;
   go(x,z,(side>0?0:Math.PI)+log.a);
   const sign=()=>side*((p.z-log.z)*log.ca+(p.x-log.x)*log.sa);
   const press=type=>btnJump.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:7,pointerType:'touch',bubbles:true}));
   press('down');press('up');
   let vault=false;
   for(let k=0;k<1.4*fps;k++){
     sim(1,k<fps*.35?m:0,fps);
     if(p.jumpAir?.rail?.c===log)vault=true;
   }
   if(sign()>-.77||!vault||!p.grounded)throw Error('trunk '+[off,side,dist,m,fps,sign(),p.grounded,vault]);
 };
 const jackal=()=>G.Combat.wild().find(w=>w.special==='roadJackal');
 const sounds=[],sound=g.sfx;
 g.sfx=(k,...args)=>{if(k==='growl')sounds.push([k,!!p.emote?.brush,jackal()?.x]);return sound(k,...args)};
 const start=()=>{
   s.q.pr={rescue:'search',sign:2};ep.steps.p_road.enter(s,g);U.quest();
   go(121.5,119.63);g.pressAction();
   for(let n=0;n<85&&!C.on;n++)sim(1);
   return [C.on,!!jackal(),p.emote?.k];
 };
 Object.assign(window,{g,s,p,ep,sim,go,cross,start,U,C,jackal,sounds});
 return !!log;
}"""
def check(page,port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Failed to load' not in e.text else None)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r=page.evaluate
    assert r(BOOT)
    r("""for(const side of [1,-1])for(const off of [0,1.74,-1.74,2.89,-2.89])
       for(const t of [[.78,0,24],[1.05,1,60],[1.96,.91,30]])cross(off,side,...t)""")
    print('PASS 30 short taps over the log',flush=True)
    r("G.Combat.giveGear('sling',true);g.give('stone',10)")
    assert r('start()')==[True,True,'pet']
    assert r('window.oldWolf=jackal();sim(61);sounds[0].slice(0,2)')==['growl',True]
    assert r('sim(59);jackal().x>sounds[0][2] && jackal().scenePace>0')
    assert r("C.skipAll();sim(5);[s.q.pr.rescue,jackal()===oldWolf,!U.busy() && oldWolf.angry && G.Lock.target===oldWolf,!!p.petTarget]")==['fight',True,True,False]
    assert r("oldWolf.hp=4;sim(14);s.q.pr.rescue")=='escort'
    assert '미가' in r('qObj.textContent')
    print('PASS hand contacts fleece, growl, same jackal, skip and escort',flush=True)
    r("s.q.pr={};g.go('c1_market');sim(12)")
    assert r('C.on')
    assert r("C.skipAll();sim(2);[s.step,G.Opening.on,opTitle.innerText,s.flags.reflect[2],G.QCam.pend]")==['c2_arrive',True,'1장 · 보디발의 집',1,None]
    assert r("G.Chapters.html().includes('구덩이 속에서')")
    r("window.angle=g.CAM.yaw;opSkip.click();sim(3)")
    assert not r("document.body.classList.contains('seam')")
    for _ in range(11):
        page.wait_for_timeout(425)
        assert r("sim(13);[U.busy(),G.Opening.on,misCard.classList.contains('on'),Math.abs(g.CAM.yaw-angle)<.01]")==[False,False,False,True]
    print('PASS one chapter title and question, stable return, no delayed cards',flush=True)
    assert not errors,errors


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        page=b.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(18000)
        check(page,server.server_port)
        b.close()
        server.shutdown()
