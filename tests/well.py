"""At a walled well the water is drawn up first; then it is poured into the jar or drunk. CHROMIUM as in journey.py."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(p, port):
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run = p.evaluate
    run(BOOT)
    r = run("""()=>{
      const g=G.Game,s=g.S(),P=g.P,out={};
      s.time=10;s.tools=Object.assign({},s.tools);
      gotoPoint(-140,-37,0);stepFrames(10);const D=G.DrawWater,L=D.wells(s),q=L.filter(q=>D.walled(q)).sort((a,b)=>Math.hypot(a.x+140,a.z+40)-Math.hypot(b.x+140,b.z+40))[0];if(!q)throw Error('no well '+JSON.stringify(L.map(q=>[q.x,q.z,q.r,q.auto,!!q.edge])));const w={x:q.x,z:q.z,a:0};
      const clear=()=>{for(const id of Object.keys(g.ENT.npcs)){const n=g.ENT.npcs[id];if(Math.hypot(n.x-w.x,n.z-w.z)<14)g.removeNPC(id);}};
      const at=()=>{clear();const a=w.a+2.4;gotoPoint(w.x+Math.sin(a)*1.6,w.z+Math.cos(a)*1.6,a);stepFrames(20);clear();};
      const act=()=>{g.pressAction();let n=0;while(!P.act&&n++<150)stepFrames(1);const k=P.act&&P.act.name||P.act&&P.act.anim;n=0;while(P.act&&n++<400)stepFrames(1);stepFrames(6);return k||'none';};
      const label=()=>(g.ctx()||{}).label;
      g.giveTool('jar');s.jarMax=s.jarMax||12;s.water=0;
      at();
      out.first=label();s.hand='jar';g.pressAction();let hk=0;while(!P.act&&hk++<150)stepFrames(1);stepFrames(24);out.hand=s.hand;while(P.act&&hk++<500)stepFrames(1);stepFrames(6);out.afterDraw=[s.water,label(),(G.Cart.bCtx()||{}).label];
      act();out.afterPour=[s.water>0,label()];
      s.water=s.jarMax;act();out.fullJar=label();
      const b=s.water;act();out.drunk=[s.water===b];
      out.still=!!(window.sceneArgs||G.Pool);
      return out;
    }""")
    print(r, flush=True)
    assert r['first'] == '물 긷기', r
    assert not r['hand'], r  # the rope takes both hands
    assert r['afterDraw'][0] == 0 and r['afterDraw'][1] == '항아리에 붓기' and r['afterDraw'][2] == '마시기', r
    assert r['afterPour'] == [True, '물 긷기'], r
    assert r['fullJar'] == '마시기', r
    assert r['drunk'] == [True], r
    assert not errors, errors[:3]


if __name__ == '__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(50000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
    print('Drawing, pouring, drinking and a full jar at the well passed.')
