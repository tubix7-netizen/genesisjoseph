"""Verify first input, no autoplay, and a gesture-only browser setup."""
from streets import QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

TRACE = """(()=>{
  const Native=window.AudioContext;
  window.outputs=[];
  window.started=0;
  window.AudioContext=function(opt){
    if(window.gestureOnly&&!navigator.userActivation.hasBeenActive)throw Error('tap required');
    const ctx=new Native(opt);
    outputs.push(ctx);
    for(const key of ['createBufferSource','createOscillator']){
      const fn=ctx[key].bind(ctx);
      ctx[key]=(...args)=>{
        const source=fn(...args),start=source.start.bind(source);
        source.start=(...p)=>{started++;return start(...p);};
        return source;
      };
    }
    return ctx;
  };
})();"""


def check(page, port, mode):
    seen=[]
    page.on('pageerror',lambda e:seen.append(str(e)))
    page.add_init_script(("window.gestureOnly=true;" if mode=='gestureOnly' else "")+TRACE)
    page.route("https://fonts.**",lambda r:r.abort())
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    before=page.evaluate('[G.Audio.on,!!G.Audio.core(),started,outputs.map(c=>c.state)]')
    assert before==[False,False,0,[] if mode=='gestureOnly' else ['suspended']],before
    if mode=='keyboard':
        page.keyboard.press('w')
    else:
        page.tap('[data-start]')
    page.wait_for_function("G.Audio.on&&G.Audio.core()?.ctx.state==='running'&&started>0")
    page.keyboard.press('d')
    assert page.evaluate("outputs.length===1&&outputs[0]===G.Audio.core().ctx")
    assert not seen,seen
    print(mode,'silent before first input, then one running context',flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        for mode in ['touch','gestureOnly','keyboard']:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=[
                '--enable-unsafe-swiftshader','--mute-audio','--autoplay-policy=user-gesture-required'])
            page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,
                                  has_touch=True,locale='ko-KR',service_workers='block')
            check(page,server.server_port,mode)
            browser.close()
        server.shutdown()
