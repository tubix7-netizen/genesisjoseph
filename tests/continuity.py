"""Exercise the final, displayed skeleton across interrupted actions and turns.

Set CHROMIUM as in journey.py. The test clock advances independently of GPU speed.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

TEST = """fps=>{
  window.fps=fps;
  const g=G.Game,P=g.P,S=g.S(),A=G.Acts,q=g.INPUT,H=G.Homes,B=G.HBI;
  const X=G.Motion.Muscle;
  // Opposite rotations are ambiguous in Euler space. Check all three axes
  // and a half turn that shares its axis between two of them.
  for(const pose of [[Math.PI,0,0],[0,Math.PI,0],[0,0,-Math.PI],[0,Math.PI,Math.PI*.53]]){
    const ref=[0,0,0],out=ref.slice(),v=ref.slice();
    const angle=X.delta(pose,ref,0,v);
    X.rotate(out,ref,0,...v);
    if(Math.abs(angle-Math.PI)>1e-6||X.delta(pose,out,0,v)>.00005)throw Error('off-axis half turn');
  }
  const names=['pelvis','head','handL','handR','footL','footR','fArmL','fArmR','shinL','shinR'];
  const metrics={frames:0,fired:[],gestures:0,turn:0,start:0,arm:0,head:0,heel:0,
    yaw:0,rise:0,drift:0,door:[],first:[],samples:0,nonzero:0};
  const d3=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  function diff(a,b){
    let tr=0;
    for(let i=0;i<11;i+=4){
      const x=a.subarray(i,i+3),y=b.subarray(i,i+3);
      tr+=(x[0]*y[0]+x[1]*y[1]+x[2]*y[2])/(Math.hypot(...x)*Math.hypot(...y));
    }
    return Math.acos(Math.max(-1,Math.min(1,(tr-1)/2)));
  }
  let prev,label,door=false;
  const sample=(k,first,dt)=>{
    // At takeoff the collider rises immediately while the visible body
    // loads the planted foot. Measure both the pose relative to its arc
    // (including ground corrections) and the actual on-screen translation.
    const xyz=[P.x,P.y+G.JumpMotion.takeoffOffset(P.pst),P.z],r=P.rig;
    const height=[r.world[B.pelvis][13],r.world[B.head][13]];
    if(!r.bones.every(Number.isFinite)||!r.flow||!r.flow.rot.every(Number.isFinite))throw Error('bad pose '+k);
    const pose=names.map(n=>xyz.map((x,i)=>r.world[B[n]][12+i]-x));
    const rot=r.world.slice(0,13).map(m=>m.slice(0,11));
    const act=P.pst.act;
    if(door&&act&&!metrics.door.includes(act))metrics.door.push(act);
    if(prev){
      if(k==='jump'||k==='land'){
        const speed=Math.max(...height.map((h,i)=>Math.abs(h-prev.height[i])/dt));
        const loading=k==='jump'&&P.jumpLoad?.t<.04;
        if(!Number.isFinite(speed)||speed>(loading?1.8:8.5))
          throw Error('vertical pop '+[k,metrics.frames,speed]);
      }
      const a=rot.map((m,i)=>diff(m,prev.rot[i])/dt);
      const dist=pose.map((m,i)=>d3(m,prev.pose[i])/dt);
      const hand=Math.max(dist[2],dist[3]);
      if(first){
        metrics.first.push(k);
        metrics.start=Math.max(metrics.start,hand);
        metrics.turn=Math.max(metrics.turn,a[0]);
      }
      metrics.yaw=Math.max(metrics.yaw,a[0]);
      metrics.arm=Math.max(metrics.arm,hand);
      metrics.head=Math.max(metrics.head,dist[1]);
      metrics.heel=Math.max(metrics.heel,dist[4],dist[5]);
      metrics.rise=Math.max(metrics.rise,dist[0]);
      if(a[0]>14.4||hand>9.8||dist[0]>4.25||dist[1]>5.53)
        throw Error('discontinuity in '+[label,k,metrics.frames,a[0],hand,dist[0],dist[1]]);
      if(k==='walk'){
        metrics.samples++;
        if(d3(xyz,prev.xyz)>.00004)metrics.nonzero++;
      }
    }
    label=k;metrics.frames++;prev={rot,pose,xyz,height};
  };
  const advance=(k,seconds,y=0,x=0,check=false)=>{
    let t=0;
    while(t<seconds-.000001){
      const dt=1/(window.fps=fps||[24,60,60,30,90,60,25,30][metrics.frames%8]);
      q.mx=x;stepFrames(1,y);q.mx=0;
      sample(k,t===0&&check,dt);t+=dt;
    }
    window.fps=fps||30;
  };
  S.step='p_road';S.done=false;S.time=13;
  const reset=()=>{
    gotoPoint(139,93,0);stepFrames((fps||30)*.5|0);prev=null;
    advance('ready',.55);
  };
  reset();
  advance('walk',.54,-.44);
  advance('run',.64,-1);
  advance('turn',.313,1);
  advance('turn2',.271,-1);
  advance('strafe',.45,0,-1);
  advance('stop',.865);
  g.jump();advance('jump',.187,-1);g.jumpRelease();
  advance('land',.98,-.57);advance('idle',.42);
  P.crouch=true;advance('sneak',.68,-.72);
  P.crouch=false;advance('rise',.866);
  reset();
  const all=['sitg','sitHug','kneelRest','squat','lie','warmHands','crossArms','pray','prostrate',
    'raiseHands','bow','wave','clap','cheer','laugh','weep','think','point','stretch','flute','dance','dance2','eat','drink'];
  for(const k of fps===30?all:['sitg','lie','prostrate','pray','wave','eat','drink']){
    if(!A.play(k,{quiet:true}))throw Error('cannot start '+k);
    metrics.gestures++;
    advance(k,k==='lie'?4.4:k==='prostrate'?3.72:1.77);
    A.stop();advance('leave '+k,.354,0,.836,true);advance('settle',1.168);
  }
  reset();
  for(const [key,dur,hits,prop] of [['gather',.66,1],['chop',.862,3,'axe'],['hoe',.684,2,'hoe'],
     ['harvest',.654,1,'sickle'],['pick',.66,1],['water',1,1,'jar'],['plant',.61,1],
     ['tapDoor',.9,1],['latch',.679,1],['reach',.897,1]]){
    advance('wait',.4);
    const face=P.face+Math.PI-.1;
    g.useAction({x:P.x+Math.sin(face),z:P.z+Math.cos(face),anim:key,dur,hits,prop,
      fn(){metrics.fired.push(key);}},true);
    advance(key,P.actDur*P.actHits+.42,0,0,true);
    if(P.act||P.actionTurn||Math.abs(G.angDiff(P.face,P.rig.flow.face))>.021)throw Error('not settled '+[key,P.act,P.actT,P.actionTurn?.remain,P.face,P.rig.flow.face,g.cineOn,G.UI.busy(),S.step,S.time]);
    advance('walk away',.5,.65);advance('release',.41);
  }
  reset();
  for(const tool of ['torch','staff',null]){
    S.hand=tool;if(tool==='torch')G.Chem.torchT=90;
    advance('tool',.46);advance('walk',.37,-.66);advance('rest',.536);
  }
  const W=H.allV().find(v=>v.id==='west');
  const slot=W.homes.findIndex((_,i)=>H.describe(W,i).kind==='private');
  S.step='j_end';S.done=true;S.flags.freeIntro=1;S.time=13;
  atHouse('west',slot);prev=null;
  advance('front',.686);
  const action=g.ctx()?.label;door=true;g.pressAction();advance('ask',4.6,0,0,true);
  if(!H.doors.outside()||!g.npc('hHost')?.vis)throw Error('no host '+[action,P.x,P.z,g.cineOn,S.time,metrics.door,g.ctx()?.key,G.UI.busy()]);
  advance('enter',1.228,-.68);
  if(!H.inside())throw Error('entry failed');
  advance('stop inside',1.22);
  const pos=[P.x,P.z];
  advance('still',.61);
  metrics.drift=Math.hypot(pos[0]-P.x,pos[1]-P.z);
  metrics.first=metrics.first.length;
  return metrics;
}"""


def check(page, port, rate):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type=="error" and "Failed to load" not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route("https://fonts.**", lambda r:r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&post=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    run=page.evaluate
    run(BOOT.replace("1000/30","1000/(window.fps||30)"))
    data=run(TEST,rate)
    print(rate or 'varied', {k:round(v,3) if isinstance(v,float) else v for k,v in data.items()},flush=True)
    assert data["gestures"]==(24 if rate==30 else 7)
    assert len(data["fired"])==len(set(data["fired"]))==10
    assert data["first"]==data["gestures"]+11
    assert data["turn"]<6.8 and data["start"]<5.5 and data["drift"]<.002
    assert "tapDoor" in data["door"] and data["nonzero"]==data["samples"]
    assert data["heel"]<11.4 and data["rise"]<3.86
    assert not errs,errs[:4]


if __name__=="__main__":
    h=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1",0),h) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader"])
        for rate in [30,60,24,0]:
            page=browser.new_page(viewport={"width":760,"height":506},locale="ko-KR",service_workers="block")
            page.set_default_timeout(30000)
            check(page,server.server_port,rate)
            page.close()
        browser.close()
        server.shutdown()
    print("Turns, interruptions, tools, room entry and variable time steps passed.")
