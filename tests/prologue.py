"""Walk the introduction and both dreams without teleporting or skipping a scene.
Use the same CHROMIUM setting as journey.py. Only screenshots trigger GPU work.
"""
from journey import QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

SCRIPT = """()=>{
  const g=G.Game,C=G.Cine,P=g.P,B=G.HBI,s=g.S(),dr=g.EP()._dbg.DR,q=g.INPUT;
  const render=G.R.render;
  G.R.render=(...args)=>window.args=args;
  let t=performance.now(),ticks=0,last='',sample=0;
  performance.now=()=>t;
  const fps=window.hz||30,previous=new Map(),diag={
    shared:0,palmRise:[1,-1],wristGap:0,maxTurn:0,highHands:0,minHead:3,
    slumped:0,work:0,seen:new Set(),phases:new Set(),cuts:[],turns:[],triggers:[]
  };
  const guard=diag.joints={first:0,visible:0,foot:0,reachFoot:0,approachFrames:0,hand:0,head:0,root:0,furthest:0,through:[],warps:[],ups:[],pit:1,pitTop:0};
  const fade=document.getElementById('cineFade');
  let prior=null;
  function checkContinuity(){
    const pose=P.pst.act||'-',xyz=[P.x,P.y,P.z];
    const v=[B.pelvis,B.head,B.handL,B.handR,B.footL,B.footR];
    const at=v.map(i=>xyz.map((x,k)=>P.rig.world[i][k+12]-x));
    const now={pose,xyz,at,black:Number(fade.dataset.o||0)};
    const prev=prior;prior=now;
    if(!prev)return;
    const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
    const root=dist(xyz,prev.xyz);
    const label=prev.pose+'>'+pose;
    if(root>.44){
      // Moving between camp and a dream, or to the next day, is a
      // deliberate scene change. Both sides must meet in black.
      guard.warps.push([label,Math.round(root),Math.max(prev.black,now.black)]);
      return;
    }
    guard.visible++;
    const moves=at.map((a,i)=>dist(a,prev.at[i]));
    const hand=Math.max(moves[2],moves[3]),foot=Math.max(moves[4],moves[5]);
    guard.hand=Math.max(guard.hand,hand*fps);
    guard.foot=Math.max(guard.foot,foot*fps);
    if(P.magnet?.a?.approach){
      guard.approachFrames++;
      guard.reachFoot=Math.max(guard.reachFoot,foot*fps);
    }
    guard.head=Math.max(guard.head,moves[1]*fps);
    guard.root=Math.max(guard.root,root*fps);
    if(prev.pose!==pose&&['pitRise','pitLook','wearCoat','sheafBack','riseFromFire'].includes(pose)){
      guard.through.push(pose);
      guard.first=Math.max(guard.first,hand*fps);
      guard.furthest=Math.max(guard.furthest,root);
    }
    if(pose==='pitRise'||pose==='pitLook'){
      // Measure each forearm and the roots of the fingers against
      // both knees in final skinned space, including the first frame.
      const w=P.rig.world;
      const joint=(name,tip=0)=>[0,1,2].map(i=>w[B[name]][12+i]-tip*w[B[name]][4+i]);
      for(const side of ['L','R']){
        const e=joint('fArm'+side),h=joint('hand'+side),f=joint('hand'+side,.114);
        for(const knee of [joint('shinL'),joint('shinR')]){
          for(let i=0;i<=15;i++){
            const [a,b,u]=i<=10?[e,h,i*.1]:[h,f,(i-10)*.2];
            const pt=a.map((x,k)=>x+(b[k]-x)*u);
            guard.clearance=Math.min(guard.clearance??1,dist(pt,knee));
          }
        }
      }
    }
    if(pose==='pitRise'){
      guard.pit=Math.min(guard.pit,at[4][1],at[5][1]);
      guard.pitTop=Math.max(guard.pitTop,at[4][1],at[5][1]);
      if(P.cpose.t>1.16&&at[3][1]>at[1][1]+.156)guard.ups.push(ticks);
    }
  }
  function watch(){
    checkContinuity();
    const sh=C.on?C.shots[C.i]:null;
    const key=[s.step,dr.ph,C.on?C.i:-1,sh?.t?.slice(0,6)].join('/');
    if(key!==last){
      diag.cuts.push([ticks,key]);last=key;sample=0;previous.clear();
    }
    sample++;
    diag.phases.add(dr.ph);
    if(!P.rig.bones.every(Number.isFinite)||![g.CAM.x,g.CAM.ly,g.CAM.z].every(Number.isFinite))throw Error('invalid pose or camera '+key);
    if(P.cpose?.k==='takeCoat'&&C.t>.65&&C.t<6.5){
      const shared=C.t>3.14&&C.t<3.67;
      if(shared)diag.shared++;
      for(const side of ['L','R']){
        const other=side==='L'?'R':'L',j=g.npc('jacob');
        const M=P.rig.world[B['hand'+side]],N=j.rig.world[B['hand'+other]];
        for(const [label,m] of [['J',M],['F',N]]){
          const id=label+side,p=previous.get(id);
          if(p){
            const angle=Math.acos(Math.min(1,Math.max(-1,(p[0]*m[0]+p[1]*m[1]+p[2]*m[2])/(Math.hypot(m[0],m[1],m[2])*Math.hypot(...p)))));
            if(angle>diag.maxTurn)diag.maxTurn=angle;
            if(angle>.42)diag.turns.push([id,C.t.toFixed(3),angle.toFixed(3)]);
          }
          previous.set(id,[m[0],m[1],m[2]]);
          if(shared){
            const hand=(side==='L'?1:-1)*(label==='J'?1:-1);
            const rise=-m[5]*.117-hand*m[1]*.019;
            diag.palmRise[0]=Math.min(diag.palmRise[0],rise);diag.palmRise[1]=Math.max(diag.palmRise[1],rise);
          }
        }
        if(shared)diag.wristGap=Math.max(diag.wristGap,Math.abs(M[13]-N[13]));
      }
    }
    if((dr.ph===1||dr.ph===2)&&G.DW.stage?.name==='field'){
      if(sample>3){
        const h=P.rig.world;
        if(Math.max(h[B.handL][13],h[B.handR][13])>h[B.head][13]+.08)diag.highHands++;
      }
      for(const n of Object.values(g.ENT.npcs)){
        if(!n.vis||!n.near||!['wheatTie','watchSheaf'].includes(n.act))continue;
        diag.seen.add(n.id);diag.work++;
        const y=(n.rig.world[B.head][13]-n.y)/(n.scale||1);
        if(n.sleep||n.st?.sleep||n.st?.sit||y<.92||!Number.isFinite(y))diag.slumped++;
        diag.minHead=Math.min(diag.minHead,y);
      }
    }
  }
  const step=(n=1)=>{while(n-->0){g.frame(t+=1000/fps);ticks++;watch();}};
  function state(){return [s.step,dr.ph,+P.x.toFixed(2),+P.z.toFixed(2),C.on?C.i:-1,C.t,g.ctx()?.key,P.act,G.UI.busy(),ticks]}
  const until=(condition,seconds)=>{
    let max=Math.ceil(seconds*fps);
    while(!condition()&&max-->0)step();return state();
  };
  // Use the same analog axes and world-relative bearing as the touch stick.
  const walk=(x,z,d=1.38)=>{
    let limit=fps*18;
    while(!C.on&&Math.hypot(x-P.x,z-P.z)>d&&limit-->0){
      const a=Math.atan2(x-P.x,z-P.z)-g.CAM.yaw;
      q.mx=Math.sin(a);q.my=Math.cos(a);step();
    }
    q.mx=q.my=0;step(8);
    if(g.ctx()?.key)diag.triggers.push(g.ctx().key);
    return state();
  };
  const result=()=>({...diag,seen:[...diag.seen],phases:[...diag.phases]});
  const photo=()=>{render.call(G.R,...args);return G.R.gl.getError();};
  Object.assign(window,{g,P,s,dr,C,state,step,until,walk,result,photo});
  return state();
}"""


def check(page,url,touch=True,hz=30):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route('https://fonts.**',lambda r:r.abort())
    page.goto(url)
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    page.locator('[data-start]').click()
    page.wait_for_function("G.Game.mode==='play'&&G.Cine.on")
    page.wait_for_timeout(810)
    run=page.evaluate
    run(f"window.hz={hz}")
    print('start',run(SCRIPT),flush=True)
    print('hand-off',run("until(()=>P.cpose?.k==='takeCoat'&&C.t>3.37,75)"),flush=True)
    assert run("photo()===0")
    print('field',run("until(()=>!C.on&&dr.ph===1,120)"),flush=True)
    assert run("step(8);photo()===0&&dr.ph===1&&!C.on")
    story_only="""()=>{
      const N=G.NightGarden;
      N.ensure();G.StarChart.open();G.UI.bigMap();
      const b={...P};
      P.x=2034;P.z=-13;G.Game.EP().bounds(P,s);
      const max=P.x;Object.assign(P,b);
      return [N.active.length,N.places().length,skyBtn.hidden,G.StarChart.opened(),!!N.guide,max<2007,!!G.UI.busy()];
    }"""
    assert run(story_only)==[0,0,True,False,False,True,False]
    for index,(x,z) in enumerate([(2003.8,1.2),(1999.2,-3.9),(1996.4,2.2),(2000,0)]):
        status=run(f"walk({x},{z})")
        print('walk',status,flush=True)
        assert status[6]==['dSw1','dSw2','dSw0','dBind'][index]
        if touch:
            page.tap('#btnA')
        else:
            page.keyboard.press('e')
        print('act',run("step(8);state()"),flush=True)
        run(f"until(()=>dr.got.reduce((a,b)=>a+b,0)>={index+1}&&!P.act||C.on,6)")
        run("step(15)")
    assert run("dr.ph===2&&dr.got.every(Boolean)")
    print('hill',run("until(()=>!C.on&&dr.ph===4,125)"),flush=True)
    assert run("photo()===0&&dr.ph===4&&!C.on")
    assert run(story_only)==[0,0,True,False,False,True,False]
    print('stars',run("walk(2000,-40,3)"),flush=True)
    assert run("dr.ph===5&&dr.at.length===11")
    print('morning',run("until(()=>s.step==='p_wake'&&!C.on,145)"),flush=True)
    assert run("!C.on&&s.step==='p_wake'&&!G.DW.stage&&photo()===0")
    # After the camera hands back control, the player should remain clear
    # of the fire. Continue on the very first forward input toward Jacob.
    path=run("""()=>{
      const start=[P.x,P.z],b=G.Base.cur();
      const seats=(b?G.Base.seats(b):[]).flatMap(q=>[-.75,-.38,0,.38,.75].map(u=>
        [q.x+Math.cos(q.a)*u,q.z-Math.sin(q.a)*u]));
      for(const [k,x,z] of G.PROPLOG||[])if(k==='logSeat')seats.push([x,z]);
      const j=g.npc('jacob'),dist=()=>Math.hypot(P.x-j.x,P.z-j.z);
      const d=dist();
      step(4);
      const drift=Math.hypot(P.x-start[0],P.z-start[1]);
      let edge=100,clear=100;
      for(let i=0;i<2.4*hz&&!C.on&&!G.UI.busy()&&dist()>1.654;i++){
        const a=Math.atan2(j.x-P.x,j.z-P.z)-g.CAM.yaw;
        g.INPUT.mx=Math.sin(a)*.72;g.INPUT.my=Math.cos(a)*.72;
        step(1);for(const [x,z] of seats)clear=Math.min(clear,Math.hypot(P.x-x,P.z-z));
        edge=Math.min(edge,Math.hypot(P.x-176,P.z-153));
      }
      g.INPUT.mx=g.INPUT.my=0;
      return {drift,clear,edge,progress:d-dist(),start,stop:[P.x,P.z],cine:C.on,step:g.S().step};
    }""")
    print('first steps', path, flush=True)
    report=run("result()")
    print('scenes',len(report.pop('cuts')),flush=True)
    print('poses',report,flush=True)
    assert report['shared']>5 and report['wristGap']<.04
    assert report['palmRise'][0]>-.01 and report['palmRise'][1]<.043
    assert report['maxTurn']<.45 and not report['turns']
    assert len(report['seen'])==11 and report['work']>1500
    assert report['highHands']==report['slumped']==0
    flow=report['joints']
    assert flow['through']==['pitRise','pitLook','wearCoat','sheafBack','riseFromFire']
    assert flow['visible']>215*hz and flow['first']<1.8 and flow['furthest']<.017
    assert flow['hand']<5.65 and flow['head']<3.45 and flow['foot']<9.2
    assert flow['approachFrames']>hz*.35 and flow['reachFoot']<8
    assert flow['root']<6.2 and not flow['ups']
    assert flow['pit']>.033 and flow['pitTop']<.149
    assert flow['clearance']>.1025
    assert len(flow['warps'])==8 and all(a[2]>.892 for a in flow['warps'])
    assert path['drift']<.005 and path['clear']>.394 and path['edge']>1.181 and path['progress']>3
    assert not path['cine']
    # The optional long camp tour remains in the Base menu.
    run("step(18);G.UI.menu('base')")
    page.locator('[data-intro]').click()
    assert run("step(4);C.on&&C.shots[0].title==='야곱의 장막'")
    assert not errors, errors[:5]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        touch = not os.getenv('DESKTOP')
        size={'width':390,'height':844} if touch else {'width':1280,'height':800}
        p=browser.new_page(viewport=size,has_touch=touch,is_mobile=touch,locale='ko-KR',service_workers='block')
        p.set_default_timeout(28000)
        check(p,f'http://127.0.0.1:{server.server_port}/?sw=0&post=0',touch,int(os.getenv('FPS','30')))
        browser.close()
        server.shutdown()
