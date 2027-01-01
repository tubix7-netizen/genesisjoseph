"""Repeat the same interaction before and after a real page reload.
A quiet second visit must still show usable controls and live results.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(p,port):
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=81;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    p.route('https://fonts.**',lambda r:r.abort())
    run=p.evaluate
    for visit in range(3):
        if not visit:
            p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=0&labor=0')
        else:
            p.reload()
        p.wait_for_selector('#eps:not(.wait) button')
        run(BOOT)
        first=visit==0
        if visit==2:
            run("G.Game.SET.help='off'")
        run("""()=>{
          const g=G.Game,U=G.UI,s=g.S(),T=G.TrailBook,L=G.Scout,C=G.Combat;
          s.flags.dlcCanaan=1;s.step='p_road';s.done=false;
          gotoPoint(139,91);stepFrames(20);
          Object.assign(window,{g,s,U,T,L,C});
        }""")
        assert run("""()=>{
          const out=[],start=s.hero.ip;
          for(let i=0;i<2;i++){
            g.insight(1,'관찰');
            out.push(toast.textContent.includes('메뉴 → 기록 → 배움'));
            if(!toast.textContent.includes('깨달음 +1'))throw Error('missing reward');
          }
          g.insight(1,'발자취',true);
          return [...out,s.hero.ip-start];
        }""")==[first,False,3]
        page=run("""()=>{
          const book=document.createElement('div');T.render(book);
          const first=!!book.querySelector('.folioHelp');
          T.render(book);
          return [first,!!book.querySelector('.folioHelp'),book.querySelector('.folioLook').textContent];
        }""")
        assert page==[first,False,'멀리 보기'],page
        assert run("L.open()")
        assert bool(run("watchHint.textContent"))==first
        assert run("""()=>{
          L.stop(true);stepFrames(12);
          if(!L.open()||watchHint.textContent||!watchSave.disabled)return false;
          L.stop(true);stepFrames(15);
          U.bigMap();return G.FieldMap.active;
        }""")
        assert ('길게' in run("fmBrief.textContent"))==first
        p.locator('#fmPlan').tap()
        assert ('목적지를 고른' in run('fmPanel.textContent'))==first
        p.keyboard.press('m')
        run("stepFrames(6);U.bigMap();stepFrames(2)")
        assert '길게' not in run("fmBrief.textContent")
        p.locator('#fmPlan').tap()
        assert '목적지를 고른' not in run('fmPanel.textContent')
        p.keyboard.press('m')
        result=run("""()=>{
          const cast=()=>({st:'wait',t:0,dir:1,kg:1.4,rest:1,tension:.69,prog:.38});
          const show=(f,st)=>{f.st=st;U.fishUI(true,f);return !fishHint.hidden && !!fishHint.textContent;};
          const a=cast(),b=cast();
          const flags=[show(a,'wait'),show(a,'wait'),show(a,'nibble'),show(a,'wait'),show(a,'bite'),show(a,'reel')];
          a.t=6;
          if(show(a,'reel'))throw Error('lingering fishing help');
          U.fishUI(false);flags.push(show(b,'wait'),show(b,'reel'));
          if(!fishMsg.textContent||fishProg.style.width!=='38%'||fishTen.style.width!=='69%')throw Error('meters');
          U.fishUI(false);
          const before=C.staffComboReady;
          for(let i=0;i<2;i++){
            C.staffComboReady=()=>true;stepFrames(4);
            if(staffCharge.hidden)throw Error('missing charge');
            flags.push(staffChargeText.textContent.includes('길게'));
            C.staffComboReady=()=>false;stepFrames(3);
          }
          C.staffComboReady=before;
          return flags;
        }""")
        assert result==[first,first,False,False,False,first,False,False,first,False],result
        assert run("""()=>{
          const C=G.Cine,P=g.P;
          const shot=()=>C.play([{cam:[P.x+2,P.y+1.5,P.z],look:[P.x,P.y+1,P.z],dur:2}],null,{cut:true});
          const count=()=>!document.querySelector('#cine .ctap').hidden;
          const value=[];
          for(let i=0;i<2;i++){
            shot();stepFrames(6);value.push(count());C.skipAll();stepFrames(30);
          }
          return value;
        }""")==[first,False]
        # Use the fallback UI on purpose. A repeated prompt must not
        # remove the counter or the actual button.
        for attempt in range(2):
            run("""()=>{window.complete=0;
              U.minigame('count',{title:'일손',need:1,hint:'연습입니다.'},()=>complete++);}""")
            assert ('연습입니다.' in run("mgBox.textContent"))==(first and attempt==0)
            assert run("!!document.getElementById('mgT')")
            p.locator('#mgBtn').tap()
            p.wait_for_function("complete===1")
        print('quiet visits',visit,'insight, map, nature, fishing, staff, film, action',flush=True)
    assert not errors,errors[:4]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(18000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
