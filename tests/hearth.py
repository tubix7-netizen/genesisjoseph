"""Test cooking in an isolated browser context. CHROMIUM as in journey.py."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(p,port):
    errors = []
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda m:errors.append(m.text) if m.type=="error" and "Failed to load resource" not in m.text or m.type=="warning" and "cookfilm" in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run = p.evaluate
    run(BOOT)
    position = run("""()=>{
      const g=G.Game,s=g.S(),h=G.Hearth,kit=h.KIT,f=G.Food,e=g.EP();
      s.time=13.8;
      const oven=e.stations.find(x=>x.id==='ovenCity');
      gotoPoint(-21.32,-59.05,Math.PI);stepFrames(165);
      const b=g.npc('ct_bak'),a=[b._cr?.k,b.x,b.z,g.ctx()?.key];
      if(!oven.on())throw Error('oven not available');
      gotoPoint(-21.35,-55.94,Math.PI);
      if(oven.on())throw Error('cook through wall');
      gotoPoint(-21.35,-59.11,Math.PI);
      window.cook=(x={meat:1},st=oven)=>{
        const pick=typeof x==='string'?Object.fromEntries(f.parts(x).map(k=>[k,1])):x;
        for(const k in pick)s.inv[k]=7;
        s.water=6;
        const r=typeof x==='string'?{out:x,n:1}:h.result(x);
        h.cook(pick,r,st);
        const R=window.R=kit.R;
        cancelAnimationFrame(R.raf);
        if(!R.film)throw Error('failed film '+r.out);
        if(!R.flow)throw Error('missing interaction');
        return r.out;
      };
      window.waitFor=(fn,max=1800)=>{
        let count=0;
        while(!R.done&&!fn()&&count++<max)R.step(.05);
        if(!fn())throw Error(R.r.out+' '+R.s.kind+' timed out at '+R.t);
        return R.s.kind;
      };
      window.frames=n=>{while(n--&&!R.done)R.step(.05);return R.s.kind;};
      window.draw=()=>{R.shot(Math.min(1,R.t/R.s.dur),.04);return f.V.gl.getError();};
      window.hot=()=>waitFor(()=>R.s===G.Embers.plan(R.st0,h.METHOD[R.r.out],f.view(R.r.out)).hot);
      window.hand=()=>waitFor(()=>R.s===G.Embers.plan(R.st0,h.METHOD[R.r.out],f.view(R.r.out)).hand);
      window.finish=()=>waitFor(()=>R.done);
      Object.assign(window,{g,s,h,kit,f,e,oven});
      return a;
    }""")
    print("bread court",position,flush=True)
    assert position[0]=='knead' and abs(position[1]+18.68)<.35
    plans = run("""()=>{
      f.V.init();
      kit.R={own:[],kit:{},T:0,seed:13};
      const errs=[],states=[0,0,0];
      try{
        for(const o of h.ALL){
          const P=f.parts(o);
          kit.R.pick=Object.fromEntries(P.map(k=>[k,1]));
          const film=G.CookFilm.direct(o,P);
          const {hot,hand,k}=G.Embers.plan(film,h.METHOD[o],f.view(o));
          states[0]+=1;
          if(hot)states[1]+=1;
          if(hand)states[2]+=1;
          if(!hand&&!hot || hot&&hot===hand || (hot&&!k))errs.push(o);
          if(hot){
            for(const oven of [true,false])for(const hz of [20,60]) {
              const coals=G.Embers.stove(k,oven,2,1);
              let result=0;
              for(let i=0;i<hz*4;i++)result=coals(1/hz,i/(hz*4),0);
              if(!(result>0&&result<1))errs.push(o+' auto');
            }
          }
        }
      }finally{for(const m of kit.R.own)f.V.free(m);kit.R=null;}
      return [states,errs];
    }""")
    print("planned, hot, hands",plans,flush=True)
    assert plans[0][0]>=410 and plans[0][1]>=327 and not plans[1]
    for dish in ('x_fig_grapes','x_dates_sesame','x_egg_lettuce','x_barley_cucumber_mint',
                 'figCake','jacobGift','hummus','x_fig_grapes_pomegranate','lentilStew'):
        result=run("""k=>{
          cook(k);
          const list=[],hot=f.steams(k);
          for(let i=0;i<R.st0.length;i++){
            waitFor(()=>R.i===i);frames(9);
            if(draw()!==0)throw Error('draw '+k+'/'+R.s.kind);
            list.push(R.s.kind);
          }
          const take=G.CookFilm.take(k,f.parts(k));
          const fx=[];if(take.puffs)take.puffs(fx,.6);
          const vapour=!!R.dish().steam||fx.length>0;
          finish();R.close(false);
          return [list,hot,vapour];
        }""",dish)
        print(dish,result,flush=True)
        assert result[1]==(dish in ('lentilStew','x_fig_grapes_pomegranate'))
        assert result[1]==result[2]
    assert run("cook()")=="skewer"
    assert run("hand();frames(7);draw()")==0
    p.locator('#kit .cookTouch').tap()
    assert run("hot();frames(4);draw()")==0
    p.keyboard.press('Space')
    result=run("""()=>{
      const before=s.inv.skewer||0;
      finish();R.skip();R.finish();const m=R.made;R.close(false);
      return [m,(s.inv.skewer||0)-before,s.inv.meat,s.flags.hearthNotes[0].out];
    }""")
    print("finish once",result,flush=True)
    assert result==[2,2,6,'skewer']
    assert run("cook('meatStew');hot();draw()")==0
    p.locator('#kit .bcancel').tap()
    assert run("[kit.R===null,s.inv.meat,h.pick.meat,s.water]")==[True,7,1,6]
    run('h.pick={};h.draw()')
    p.locator('.hearthMemory button').first.tap()
    assert run("h.pick")=={'meat':1}
    run('h.close()')
    for dish in ('flatbread','milkHoney','fishHoney','herbMix','grilledFish','x_milk_wheat','roastEgg','parched'):
        assert run("""k=>{cook(k); if(['milkHoney','herbMix'].includes(k))hand();else hot();
            frames(10);const err=draw();finish();R.close(false);return [R.made,err,kit.R===null]}""",dish)==[1,0,True]
    assert not errors,errors


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(50000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
    print('Baker, utensils, weather, manual and automatic cooking, cancellation and repeat passed.')
