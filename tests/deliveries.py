"""Mail and milestones across a saved cave trip, on a fresh player profile."""
from caverns import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page, port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.route('https://fonts.**',lambda r:r.abort())
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
        let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    run=page.evaluate
    run(BOOT)
    state=run("""()=>{
      quick();approach('jump');
      const s=stat();u.titleWait=1;
      s.letters={last:s.day,wait:[],cool:{},list:[]};
      G.Letters.send('마을 사람','무사히 돌아오세요.', ['dates',2]);
      const waitForRunner=()=>{
        let t=0;
        while(!g.ENT.npcs.mailkid && t++<1800)tick(1);
        check(t<1800,['messenger missing',stat().letters]);
        return t;
      };
      window.waitForRunner=waitForRunner;
      const start=g.inv('dates'),time=waitForRunner();
      window.startQty=start;
      g.save(true);
      check(g.readSlot('joseph').letters.wait.length===1,'save while in transit');
      use('cvInjump',55);
      const saved=g.readSlot('joseph');
      return [time,!!g.ENT.npcs.mailkid,s.letters.wait.length,s.letters.list.length,g.inv('dates')-start,
              saved.letters.wait.length,saved.player.cavern.id];
    }""")
    assert state[1:]==[False,1,0,0,1,'jump'],state
    print('Cave entry with a letter on the way',state,flush=True)
    delivery=run("""()=>{
      resume();
      const s=stat();
      tick(92);
      check(!g.ENT.npcs.mailkid && s.letters.wait.length===1,'messenger in cave');
      s.flags.trail={};
      G.Trail.check();
      check(!s.flags.trail.album,'underground album');
      exitMap();
      waitForRunner();
      const n=g.ENT.npcs.mailkid;
      n.x=p.x+.3;n.z=p.z;n.walk=null;
      tick(2);
      const state=[s.letters.wait.length,s.letters.list.length,g.inv('dates')-startQty,s.letters.list[0]?.gift];
      g.save(true);
      const saved=g.readSlot('joseph');
      return [...state,saved.letters.wait.length,saved.letters.list.length];
    }""")
    assert delivery[:3]==[0,1,2] and delivery[3] and delivery[4:]==[0,1],delivery
    print('One letter, one gift after continuing',delivery,flush=True)
    assert not errors,errors[:4]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(30000)
        check(page,server.server_port)
        page.close()
        browser.close()
        server.shutdown()
