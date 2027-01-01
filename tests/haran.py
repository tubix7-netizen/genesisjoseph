"""Seven yearly work sites, annual close, reload and the repeatable farm.
Travel is abbreviated. The minigames and dialogue acknowledge success here.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

BOOT="""()=>{
  const g=G.Game, P=g.P, U=G.UI, d=G.DLC, F=G.Haran;
  G.Title.solo=0;g.EP().start.step='p_wake';g.start('joseph',false);
  G.R.render=()=>{};
  d._seed={ch:3,T:{v:2,y:1,k:0,n:40}};
  g.start('dlc_jacob',true);
  let tm=performance.now();
  function step(n=6){while(n-->0) g.frame(tm+=1000/30);return g.ctx()?.key;}
  const state=()=>d.st('jacob');
  const walk=(x,z)=>{g.teleport(x,z,3.14);return step()};
  U.say=(lines,cb)=>cb?.();U.narr=U.say;U.fade=(mid,end)=>{mid();end?.()};
  U.minigame=(kind,o,cb)=>cb(true);
  const runYear=()=>{
    const f=state(), a=f.T;
    for(let i=0;i<6 && !f.farm.due;i++){
      const b=d.defs.jacob.target(f);
      if(!b)throw Error('no marker '+JSON.stringify(f));
      const key=walk(...b);
      if(!key?.startsWith('djY'))throw Error(JSON.stringify([key,f.T,b,P.x,P.z,U._bf]));
      const k0=a.k,y6=a.y===6;
      g.pressAction();
      if(a.wt>0)step(344);else step(4);
      // Year six: Jacob walks up, then lifts or sets down the fleece by hand (js/fit.js). It must finish within 8 s.
      if(y6){for(let w=0;w<240 && a.k===k0 && !f.farm.due;w+=4)step(4);
        if(a.k===k0 && !f.farm.due)throw Error('fleece step never ends '+JSON.stringify([a,P.act,P.carry]));}
      if(a.pour)break;
    }
    return [a.y,a.k,a.n,f.farm.due,a.pour];
  };
  Object.assign(window,{step,g,U,F,d,state,runYear,walk});
  return step();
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
    assert r(BOOT)=='djY10'
    assert r('F.places.map(({x,z})=>walk(x,z+3.62))')==['djFarm']*6
    tap=lambda selector: page.locator(selector).tap()
    def build(i):
        a=f'[data-invest="{i}"]'
        before=r('state().farm.silver')
        tap(a)
        assert r('state().farm.silver')==before
        tap(a)
        assert 0<=r('state().farm.silver')<before
    for y in range(1,8):
        rec=r('runYear()')
        if rec[-1]: page.wait_for_function('!!state().farm.due')
        assert r('state().farm.due')==y
        assert page.locator('.ha-row').count()==6
        if y==1:
            build(0)
            build(1)
            assert r('state().farm.silver===0')
            assert r('[...document.querySelectorAll("[data-invest]")].every(b=>b.disabled)')
            tap('#pX')
            assert r('step()')=='djFarm'
            assert r("g.start('dlc_jacob',false);step()")=='djFarm'
            assert r('state().farm.l')==[1,1,0,0,0,0]
            r('g.pressAction()')
        elif y<6:
            build(y)
        if y==3: tap('[data-plan="1"]')
        if y==4: tap('[data-plan="0"]')
        if y==5:page.set_viewport_size({'width':912,'height':366})
        if y==6:page.set_viewport_size({'width':375,'height':676})
        print(y,r('[state().T.n,state().farm.silver,state().farm.l,document.querySelector(".ha-proj").textContent]'),flush=True)
        tap('[data-harvest]')
        r('step()')
        assert r('state().farm.due===0')
        if y<7:assert r('state().T.y')==y+1
        if y==1:assert r('state().T.n===51 && state().farm.silver===9')
    assert r('state().ch===4 && state().fin.n>102')
    assert r('state().farm.l')==[1]*6
    r('Object.assign(state(),{ch:6,done:1});g.save(true)')
    assert r("g.start('dlc_jacob',false);step()")=='djFarm'
    r("g.pressAction()")
    for j in range(8):
        tap('[data-harvest]')
        assert r('state().farm.season')==j+1
    for i in range(6):
        build(i)
        build(i)
    before=r('state().farm')
    tap('#pX')
    assert r("g.start('dlc_jacob',false);step();state().farm")==before
    assert r('F.places.map(({x,z})=>walk(x,z+3.6))')==['djFarm']*6
    assert not errors, errors
    print('PASS',before)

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
