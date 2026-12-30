"""Fresh title, cleared title on cold boot and return to actual play."""
from streets import QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def test(browser,port):
    p=browser.new_page(viewport={'width':420,'height':844},has_touch=True,
        is_mobile=True,locale='ko-KR',service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.route('https://fonts.**',lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=1')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    assert p.evaluate("!G.Game.titleHero && G.Title.on && tSub.hidden")
    p.evaluate("localStorage.setItem('yakgil_joseph_clear','1')")
    p.reload()
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    p.evaluate("""()=>{
        const g=G.Game;let ms=performance.now();
        const render=G.R.render;
        let args;
        G.R.render=(...a)=>args=a;
        window.advance=(n=5)=>{
          while(n--)g.frame(ms+=1000/30);
          const sc=args[0];
          render.call(G.R,...args);
          const cast=Object.values(g.ENT.npcs).filter(n=>n.d.reunion&&n.vis);
          return [g.titleHero,!tSub.hidden,getComputedStyle(tVeil).opacity==='0',
            cast.length,cast.filter(n=>n.d.faceId==='jacob').length,
            cast.every(n=>n.z<g.P.z&&n.rig.bones.every(Number.isFinite)),
            sc.skinned.length,sc.cam,sc.target];
        };
        window.checkPlay=()=>{
          g.start('joseph',true);advance(12);
          return [g.mode,!!g.titleHero,!!g.npc('reunion0'),!!g.npc('jacob'),g.S().step,
              g.S().outfit,localStorage.getItem('yakgil_joseph_clear')];
        };
    }""")
    for w,h in [(420,844),(912,366),(320,568)]:
        p.set_viewport_size({'width':w,'height':h})
        result=p.evaluate('advance(44)')
        print('reunion',w,h,result,flush=True)
        assert result[:6]==[True,True,True,32,1,True] and result[6]>=8
    values=p.evaluate('checkPlay()')
    print('new slot',values,flush=True)
    assert values[:4]==['play',False,False,True] and values[-1]=='1' and values[-2]!='josephVizier'
    assert not errors,errors
    p.close()

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        test(browser,server.server_port)
        browser.close()
        server.shutdown()
