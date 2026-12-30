"""Play a working day in the Nile valley, including the optional granary.
Uses a disposable Playwright context. Run from the repository root.
"""
from streets import BOOT, QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

INIT="""()=>{
  const g=G.Game,s=g.S(),P=g.P,U=G.UI,B=G.HBI,lb=G.Labor,ct=G.GrainRecord;
  const err=(message,info)=>{throw Error(message+' '+JSON.stringify(info))};
  const req=(ok,message,info)=>{if(!ok)err(message,info)};
  s.flags.dlcCanaan=1;s.q.goshen=1;s.q.c8={five:1,walk:1};s.time=14.45;
  const go=(x,z,a=.04)=>{gotoPoint(x,z,a);stepFrames(12);return g.ctx()?.key};
  const where=ct.spot,here=()=>go(where.x,where.z+.35);
  const site=g.ENT.sites.find(k=>k.id==='granA');
  req(!ct.leaf(s)&&!ct.nearby()&&here()!=='grainMeasure','unbuilt');
  s.siteWork={granA:{n:8,opt:{}}};g.siteWork(site);
  req(s.built.granA && here()==='grainMeasure'&&ct.fixture.on,'approach',[s.step,here(),ct.spot]);
  req(Math.abs(lb.KD.heqat.litres-4.8)<.01,'grain volume',lb.KD.heqat.litres);
  const x0=P.x,z0=P.z;
  const start=(key)=>{
    req(g.ctx()?.key===key,'wrong interaction',[g.ctx()?.key,key,g.ctx()?.label]);
    g.pressAction();
    for(let i=0;i<hz*3&&!lb.q;i++)stepFrames(1);
    req(lb.q,'start failed',key);
    return [lb.q.kd,!!lb.q.tell];
  };
  const begin=(title,x,z,a=.04,n=5)=>{
    go(x,z,a);window.calls=0;
    req(lb.play('count',{title,need:n},()=>calls++),'play',title);
    return [lb.q.kd,!!lb.q.tell];
  };
  const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  const next=(until,auto=false)=>{
    const trace={peak:0,hand:0,cam:0,ink:0,caption:0,grain:false,rose:false,slots:new Set()};
    let prev,ph;
    for(let k=0;lb.q&&k<hz*72;k++){
      const q=lb.q;
      if(until!==null && !q.fin&&q.i===until && q.c===1 && !q.go)break;
      if(!auto && until===null && !q.fin){q.go=1;q.hold=true}
      stepFrames(1);
      if(!lb.q)break;
      req(!q.er && Number.isFinite(q.c+q.T+q.f),'bad frame',q.kd);
      const frame=q.cv;
      req(frame && frame.cam.concat(frame.look,[frame.fov]).every(Number.isFinite),'camera',frame);
      const hands=[B.handL,B.handR].map(b=>Array.from(P.rig.world[b].slice(12,15)));
      if(prev&&distance(prev,frame.cam)>trace.cam){
        trace.cam=distance(prev,frame.cam);
        if(trace.cam>.345)trace.bad=[q.i,q.c,q.T,q.near,q.cam.az,q.bridge?.t,prev,frame.cam,frame.look];
      }
      if(ph)trace.hand=Math.max(trace.hand,distance(ph[0],hands[0]),distance(ph[1],hands[1]));
      prev=frame.cam;ph=hands;
      if(q.fill)trace.peak=Math.max(trace.peak,q.fill);
      if(q.toss?.wind){
        req(q.toss.wind.every(Number.isFinite),'wind',q.toss);
        const w=G.Stalk?.wind||[.9,.425];
        req(Math.abs(q.toss.wind[0]*w[1]-q.toss.wind[1]*w[0])<.002,'drift',q.toss.wind);
        trace.grain=true;
      }
      if(q.atBrick)trace.slots.add(q.atBrick.join(','));
      if(q.up>.8&&q.c>1.7)trace.rose=true;
      if(q.down>.97&&q.pen){
        req(q.pen[0]>.02&&q.pen[0]<.212,'brush',q.pen);
        trace.ink++;
      }
      if(document.querySelector('#sav.lab .sb.on')) trace.caption++;
      for(const item of sceneArgs[0].dyn)req(!item.m||item.m.every(Number.isFinite),'object matrix',item.mesh?.bs);
    }
    trace.slots=trace.slots.size;
    req(trace.cam<.48 && trace.hand<.37,'abrupt change',trace);
    if(until===null){
      req(!lb.q&&!lb.on&&!ct.on&&!U.busy()&&!g.cineOn&&!document.body.classList.contains('savoring'),'did not finish',[lb.q?.kd,lb.q?.i,U.busy(),ct.on]);
      stepFrames(18);
    }
    return trace;
  };
  Object.assign(window,{g,s,P,U,lb,ct,here,go,start,begin,next,req,x0,z0});
  return [ct.spot,lb.KD.heqat.litres,g.inv('dates')];
}"""

def check(p,port,quality,rate):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack or e)))
    p.on('console',lambda m:errors.append(m.text) if (m.type=='error' and 'Failed to load' not in m.text) or 'labor draw' in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
        let seed=267;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        window.hz="""+str(rate))
    p.route('https://fonts.**',lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=1&q={quality}')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT.replace('1000/30','1000/hz'))
    if p.locator('#rotGo').is_visible():
        p.locator('#rotGo').tap()
    spot,volume,dates=run(INIT)
    print('desk',quality,spot,volume,flush=True)
    assert run("start('grainMeasure')")==['heqat',True]
    for i,word in enumerate(['채우기','고르기','붓기']):
        trace=run(f'next({i},true)')
        assert p.locator('#sav.lab .now.on').inner_text().startswith(word)
        assert run("lb.q.c===1 && lb.q.i")==i
        p.locator('#sav.lab .now.on').tap()
        if i==1:
            assert run("lb.q.fill")>.99
        assert run('photo().length>10000 && !G.R.gl.getError()')
        print(word,trace,flush=True)
    run("next(null,true)")
    assert run("Math.hypot(P.x-x0,P.z-z0)")<.03
    assert run("[g.inv('dates'),s.flags.heqatCount,ct.on]")==[dates+1,1,False]
    assert run("JSON.parse(localStorage.genesisSave_joseph).flags.heqatDay===s.day")
    assert run("here();start('grainMeasure')")==['heqat',False]
    idle=run("next(null,true)")
    print("automatic",idle,flush=True)
    assert idle['caption']==0 and idle['peak']>.99
    assert run("[g.inv('dates'),s.flags.heqatCount]")==[dates+1,1]
    assert run("s.day++;here();start('grainMeasure')")==['heqat',False]
    run("stepFrames(20);G.Cine.skipAll();stepFrames(hz*2)")
    assert run("[ct.on,lb.on,U.busy(),g.inv('dates'),s.flags.heqatCount]")==[False,False,False,dates+2,2]
    value,bonus=run('[s.silver,G.Econ.boost(5)]')
    assert run("go(16,-59.1);start('ctCount')")==['tally',False]
    ink=run("next(null)")
    assert ink['ink']>8 and not ink['caption'] and ink['cam']<.34
    reward=run("[s.silver,s.flags.ctPerfect,s.flags.ctDay===s.day,JSON.parse(localStorage.genesisSave_joseph).silver]")
    assert reward==[value+bonus,1,True,value+bonus],(reward,value,bonus)
    print('tally',ink,'paid',bonus,flush=True)
    # Interrupt the actual pen stroke via the clerk's normal conversation.
    # The unfinished line belongs to the clerk even when the player is working.
    frozen=run("""()=>{
        go(12.28,-57.08);
        const n=g.npc('scribeR'),k=n.st.register;
        for(let i=0;i<hz*7&&k.touch<.91;i++)stepFrames(1);
        req(k.touch>.9 && n.st.act==='registerGrain','missing nib',k);
        const f=k.clock,x=n.x,z=n.z;
        g.talkTo(n.id);stepFrames(hz*2);
        req(U.inDialog() && k.clock===f && k.touch<.001 && k.rest>.99,'did not pause',k);
        req(n.x===x && n.z===z && n.rig.bones.every(Number.isFinite),'scribe moved');
        req(Math.abs(G.angDiff(n.face,n.homeFace))<.18,'spinning stool',n.face);
        return f;
    }""")
    p.wait_for_timeout(200)
    run('U.advance()')
    p.locator('#dChoices').get_by_text('떠나기',exact=True).tap(timeout=3000)
    resumed=run("""()=>{
        stepFrames(hz*2);
        const n=g.npc('scribeR');
        req(!U.inDialog()&&!n.talking && n.st.register.rest<.03,'stuck listening');
        return n.st.register.clock;
    }""")
    assert frozen<resumed<frozen+2
    print('clerk stopped at',frozen,'continued at',resumed,flush=True)
    for title,x,z,mode,learn in [('키질',-61.5,-149.6,'winnow',True),('벽돌 찍기',24.5,-55.65,'press',True),('흙벽돌 찍기',1.5,73.28,'press',False)]:
        assert run(f"begin('{title}',{x},{z})")==[mode,learn]
        trace=run('next(null)')
        assert run('calls')==1
        if mode=='winnow':
            assert trace['grain']
        else:
            assert trace['slots']==5 and trace['rose']
        if not learn:
            assert not trace['caption']
        print(title,trace,flush=True)
    run("U.menu('journal')")
    leaf=p.locator('#panel .nileLeaf')
    assert leaf.count()==1 and leaf.get_attribute('open') is None
    leaf.locator('summary').tap()
    assert leaf.locator('section').count()==5 and '4.8리터' in leaf.inner_text()
    assert run("Array.from(document.querySelectorAll('.nileLeaf a')).every(a=>a.href.startsWith('https://') && a.target==='_blank')")
    assert run("document.querySelector('.nileLeaf').scrollWidth <= document.querySelector('.nileLeaf').clientWidth+2")
    run('U.closePanel();stepFrames(25)')
    assert not run("U.busy()")
    assert run("""()=>{
        const probe=()=>g.CTX.flatMap(fn=>fn(s)||[]).some(a=>a.key==='grainMeasure');
        here();const a=probe();s.step='c6_open';const b=probe();
        s.step='c2_days';const c=probe();s.step='j_end';P.ride={m:{sp:'camel'}};const d=probe();P.ride=null;
        delete s.built.granA;const e=probe();return [a,b,c,d,e];
    }""")==[True,False,False,False,False]
    assert not errors,errors[:3]
    print('PASS Nile',quality,rate,flush=True)

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        for q,fps,width,height in [('low',24,420,751),('high',60,912,366)]:
            p=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
            p.set_default_timeout(32000)
            check(p,server.server_port,q,fps)
            p.close()
        browser.close()
        server.shutdown()
