"""Run the actual cooking film clock for every dish without user input.

Use a disposable browser profile. Render sample dishes in hearth.py. This
check drives all timing, inventory and entrance/exit logic without drawing
thousands of images, requiring a specific frame rate, or touching any save.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def all_recipes(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if 'cookfilm' in m.text and m.type in ('error','warning') else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT)
    n=run("""()=>{
      const g=G.Game,s=g.S(),h=G.Hearth,f=G.Food,oven=g.EP().stations.find(s=>s.oven);
      window.bakeAll=(start,count)=>{
        const bad=[];let max=0;
        for(const k of h.ALL.slice(start,start+count)){
          const pick=Object.fromEntries(f.parts(k).map(k=>[k,1]));
          for(const t in pick)s.inv[t]=6;
          const old=s.inv[k]||0;
          s.water=4;
          const recipe={out:k,n:1};
          h.cook(pick,recipe,oven);
          const R=h.KIT.R;
          if(!R?.film)throw Error('not a cooking film '+k);
          cancelAnimationFrame(R.raf);
          if(R.st0.some(a=>a.gate||a.tap))bad.push(k+' prompt');
          const duration=R.st0.reduce((t,q)=>t+q.dur,0);
          let j=0;
          while(!R.done&&j++<Math.ceil(20*(duration+1)))R.step(.05);
          if(!R.done||R.made!==1||s.inv[k]!==old+1-(pick[k]||0))bad.push(k+' outcome '+R.made);
          if(document.querySelector('.cf.oneTouch,.cf .now.on'))bad.push(k+' controls');
          max=Math.max(max,j/20);
          R.close(false);
          if(h.KIT.R||G.UI.busy())bad.push(k+' exit');
        }
        return [bad,max];
      };
      return h.ALL.length;
    }""")
    duration=0
    for first in range(0,n,20):
        bad,seconds=run(f'bakeAll({first},20)')
        assert not bad,bad
        duration=max(duration,seconds)
        if first%100==0:
            print('cooked through',min(n,first+20),flush=True)
    assert not errors, errors[:5]
    print(n,'recipes finished hands-free. Longest simulated time',duration)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(60000)
        all_recipes(p,server.server_port)
        browser.close()
        server.shutdown()
