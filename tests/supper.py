"""Potiphar's first supper waits for Joseph, even after resuming an old save."""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright


def check(page, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.route('https://fonts.**',lambda r:r.abort())
    page.goto(url, wait_until='domcontentloaded')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r = page.evaluate
    r("""()=>{
        const g=G.Game,ep=g.EP(),U=G.UI,C=G.Cine;
        G.Title.solo=0;ep.start.step='p_wake';g.start('joseph',false);
        G.R.render=()=>{};
        let t=performance.now();
        const sim=n=>{while(n--)g.frame(t+=1000/30)};
        const settle=()=>{sim(3);if(C.on)C.skipAll();sim(16)};
        const read=()=>{const s=g.S();return [s.step,s.day,s.time,!!s.q.c2?.ate,g.ctx()?.key]};
        const waitDay=()=>{const rate=ep.timeScale;ep.timeScale=2400;try{sim(32)}finally{ep.timeScale=rate}return read()};
        const s=g.S();s.step='c2_work';s.flags.opened=1;s.day=32;s.time=25.6;
        g.teleport(-42.5,52.65,1.57);g.go('c2_supper');settle();
        Object.assign(window,{g,ep,U,C,read,sim,settle,waitDay});
    }""")
    expected = ['c2_supper',32,19.2,False,'c2Eat']
    assert r('read()') == expected, r('read()')
    assert r('waitDay()') == expected, r('read()')
    assert r("g.npc('ameni').vis && !g.npc('ameni').sleep")
    print('PASS late arrival, day-long wait and companion', flush=True)
    # Old autosaves can be at dawn with a stale first-day marker.
    r("""()=>{const s=g.S();s.time=6.01;s.q.c2.sd0=s.day-1;g.save(true);
        g.start('joseph',false);settle();}""")
    assert r('waitDay()') == expected, r('read()')
    r("g.pressAction();sim(3)")
    assert r("JSON.parse(localStorage.genesisSave_joseph).q.c2.ate") == 1
    # The meal is a short film now: bread goes from Ameni's hand into Joseph's.
    assert r("C.on && C.shots.length===2 && g.npc('ameni').st.act==='supGive'")
    r("sim(150)")
    assert r("g.P.cpose.k==='supTake' && Math.hypot(g.P.x-g.npc('ameni').x,g.P.z-g.npc('ameni').z)<1.7")
    r("settle()")
    assert r("!g.P.cpose && !g.npc('ameni').st.act?.startsWith?.('sup')")
    for _ in range(10):
        if not r("U.busy()"): break
        page.wait_for_timeout(205)
        r("U.advance();sim(5)")
    assert r("g.step().obj(g.S())") == '숙소 짚자리에서 자기'
    r("g.start('joseph',false);settle();g.teleport(-46.8,50,0);sim(15)")
    assert r("waitDay()") == ['c2_supper',32,19.2,True,'c2Sleep1'], r('read()')
    print('PASS morning save, eating once and resuming at the mat', flush=True)
    # He is seen lying down for about three seconds before the hours begin to run.
    r("g.pressAction();sim(140)")
    assert r("C.on && g.S().time>19.2"), r("read()")
    r("C.skipAll();sim(4)")
    page.wait_for_timeout(1470)
    r("sim(44)")
    print('morning',r('read()'),flush=True)
    assert r("g.S().step==='c2_days' && g.S().day===33 && g.S().time>=6 && g.S().time<8")
    # The first morning card deliberately jumps to 07:00 and pauses the clock.
    r("settle()")
    for _ in range(9):
        if not r("U.busy()"): break
        page.wait_for_timeout(215)
        r("U.advance();sim(5)")
    assert r("const startTime=g.S().time;sim(35);g.S().time>startTime")
    assert not errors, errors
    print('PASS night sky, one sunrise and a running clock the next day', flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        page=b.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        check(page,f'http://127.0.0.1:{server.server_port}/?sw=0&post=0&mw=0')
        b.close()
        server.shutdown()
