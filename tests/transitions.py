"""Replay the hand-off into Hebron through real WebGL canvas layers.

The camera alone could pass this test even with a fully visible camp
superimposed on black. Check the extra canvas and its pixels as well.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port,post):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console', lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      window.hz=30;
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    p.route("https://fonts.**",lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post={post}&mw=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run('window.glDraw=G.R.render;true')
    run(BOOT.replace("1000/30","1000/hz"))
    run("""()=>{
      const g=G.Game,P=g.P,s=g.S(),C=G.Cine,E=g.EP(),V=G.Veil;
      const shot=()=>C.shots?.[C.i];
      const state=()=>[shot()?.title||C.i,C.t,g.CAM.y-P.y,+cineFade.style.opacity,V.o,V.solid,veil.hidden,!!C.pending];
      const layer=()=>!veil.hidden&&V.o>0&&!V.solid;
      Object.assign(window,{g,P,s,C,E,V,shot,state,layer,fast:G.R.render});
      s.step='p_dream';s.done=false;s.time=16.2;E._dbg.dream.fatherHears(s,g);
      for(let n=0;n<1800&&(C.i!==4||C.t<3.24);n++)stepFrames(1);
      G.R.render=glDraw;stepFrames(1);
    }""")
    assert run("shot().title==='꿈꾸는 자'&&+cineFade.style.opacity===1&&!layer()")
    v=run("""()=>{
      const watch=[];
      for(let n=0;n<21;n++){
        stepFrames(1);watch.push(state());
      }
      return watch;
    }""")
    morning=[x for x in v if x[0]=='야곱의 장막']
    assert morning and morning[0][3]>.999, v
    assert all(x[6] and not x[7] and x[2]>23 and x[4]==0 for x in morning),morning
    assert all(a[3]>=b[3] for a,b in zip(morning,morning[1:]))
    assert run("G.R.gl.getError()===0")
    print('black to valley, no intervening layer', post,morning[0],flush=True)
    # Compare the veil to what was presented, even after camera, actor
    # and time are changed. No animation should be stepped by a capture.
    q=run("""()=>{
      G.R.render=fast;stepFrames(50);
      G.R.render=glDraw;stepFrames(1);
      const ref=document.createElement('canvas');
      ref.width=view.width;ref.height=view.height;
      const ctx=ref.getContext('2d');ctx.drawImage(view,0,0);
      const frame=ctx.getImageData(0,0,ref.width,ref.height).data;
      const last=new Float32Array(P.rig.bones);
      const cm=g.CAM,old=cm.x;
      cm.x+=33;
      const capture=V.take();
      cm.x=old;
      const same=last.every((v,i)=>v===P.rig.bones[i]);
      const shot=veil.getContext('2d').getImageData(0,0,veil.width,veil.height).data;
      let score=0,color=0;
      for(let i=0;i<frame.length;i+=16){color+=frame[i];score+=Math.abs(shot[i]-frame[i]);}
      V.drop();G.R.render=fast;
      return [capture,same,color*16/frame.length,score*16/frame.length,G.R.gl.getError(),G.R.post?.level];
    }""")
    print('outgoing picture',post,q,flush=True)
    assert q[0] and q[1] and q[2]>15 and q[3]<1.2 and not q[4],q
    # Tap the final black screen, skip a whole scene, and trigger a
    # late cut from the episode tick after normal camera evaluation.
    for rate in [24,60,120]:
        v=run("""rate=>{
          hz=rate;V.drop();C.done=null;C.skipAll();V.drop();s.step='p_dream';
          const next=()=>E._dbg.dream.dreamDone(s,g);
          C.play([{black:true,dur:1.6,title:'꿈꾸는 자'}],next,{cut:true});
          stepFrames(hz);
          if(rate===24)C.skipAll();else C.skip();
          const first=state();stepFrames(1);
          const early=state();stepFrames(Math.ceil(hz*.45));
          return [first,early,state()];
        }""",rate)
        assert all(x[0]=='야곱의 장막' and (x[6] or x[5]) for x in v),v
        assert v[1][2]>24 and v[1][3]>.94 and not v[1][7],v
    v=run("""()=>{
      C.done=null;C.skipAll();V.drop();hz=30;stepFrames(50);
      const update=E.update;
      let gestures=0;
      E.update=function(){E.update=update;C.play([{
        cam:[P.x+6,P.y+9,P.z+1],look:[P.x,P.y+1,P.z],keepFrame:true,dur:2,
        each(){gestures++;}
      }],null,{cut:true});};
      stepFrames(1);return [gestures,state(),g.cineCam?.y===g.CAM.y];
    }""")
    assert v[0]==1 and not v[1][7] and v[2],v
    assert not errors,errors[:5]
    print('own clock, skips and late camera ok',post,flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        blank=browser.new_page()
        for post in [1,0]:
            p=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
            p.set_default_timeout(30000)
            check(p,server.server_port,post)
            p.close()
        browser.close()
        server.shutdown()
