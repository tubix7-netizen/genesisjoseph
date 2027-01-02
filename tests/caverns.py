"""All six crossings, real walking inputs, one-time loot, old saves and jumps.
Run with the same CHROMIUM setting as journey.py. Uses isolated local storage.
"""
from journey import QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


BOOT = r"""()=>{
  G.Title.solo=0;
  const g=G.Game,p=g.P,u=G.UI,c=G.Caves,cam=g.CAM,ep=g.EP(),key=()=>g.ctx()?.key;
  const assert=(ok,detail)=>{if(!ok)throw Error(JSON.stringify([detail,key(),p.x,p.y,p.z,u.busy()]))};
  ep.start.step='p_wake';g.start('joseph',false);
  let ms=performance.now(),s=g.S(),room;
  const render=G.R.render;let frame;
  G.R.render=(...args)=>frame=args;
  function tick(n=1,forward=0,fps=30){
    g.INPUT.my=-forward;
    while(n-->0)g.frame(ms+=1000/fps);
    g.INPUT.my=0;
    assert(p.rig.bones.every(Number.isFinite)&&[p.x,p.z,p.y,cam.x,cam.y,cam.z].every(Number.isFinite),'non-finite pose or lens');
  }
  s.step='j_end';s.time=11;s.done=true;s.flags.freeIntro=1;
  Object.assign(s.flags,{free:1,dlcCanaan:1,tips:{caveJump:1},dreamsTold:Object.fromEntries(G.Dreams.list.map(d=>[d.id,1]))});
  s.q.goshen=1;s.q.c8={five:1,walk:1};
  tick(3);
  const rooms=[G.Cave.room,...c.list],stones=c.course();
  function approach(id) {
    room=rooms.find(v=>v.id===id);
    const m=room.mouth;
    g.teleport(m.x+Math.sin(m.f)*1.7,m.z+Math.cos(m.f)*1.7,m.f+Math.PI);
    cam.yaw=m.f;cam.pitch=.13;g.snapCam();tick(22);
    return key();
  }
  function use(k,n=28){
    assert(key()===k,'expected '+k);g.pressAction();tick(n);
  }
  const inside=()=>{
    assert(c.current()===room&&!p.ride&&!p.swim&&!p.town,'wrong layer');
    assert(p.y>=room.st.y-.01 && cam.y<room.ceiling(cam.x,cam.z),'eye above ceiling or feet below floor');
    assert(getComputedStyle(mapwrap).visibility!=='hidden','missing minimap');
    if(!room.jump)assert(g.hand()==='torch'&&G.Chem.torchT>0,'torch out');
    assert(!G.Combat.inCombat,'surface combat');
    return [room.id,p.y-room.st.y,key()];
  };
  function enter(id){
    const k=approach(id);
    use(id==='sage'?'caveIn':'cvIn'+id,55);
    assert(!u.busy(),['stale fade',k]);return inside();
  }
  function leave(){
    use(room.id==='sage'?'caveOut':'cvOut',46);
    const m=room.mouth;
    assert(!g.inCave()&&!c.current()&&!p.climb&&!G.Scare.dark,'outside still in cave');
    assert(Math.abs(p.y-g.W().heightAt(p.x,p.z))<.6&&Math.hypot(p.x-m.x,p.z-m.z)>3.5,'exit inside hill');
    assert(g.hand()!=='torch'&&G.Chem.torchT<=0,'stale torch');
    assert(!key()?.startsWith('cvIn')&&key()!=='caveIn','immediate re-entry');
    assert(!document.body.classList.contains('inGrotto'),'stale HUD');
  }
  function walk(goal,stop=.48){
    const [x,z]=typeof goal==='string'?room.CH[goal]:goal;
    const X=room.st.x+x,Z=room.st.z+z;
    for(let i=0;i<380;i++){
      const d=Math.hypot(p.x-X,p.z-Z);
      if(d<stop){tick(8);inside();return key();}
      cam.yaw=Math.atan2(p.x-X,p.z-Z);
      tick(1,Math.min(.98,d+.1));
      assert(!p.swim&&!p.town&&!p.climb&&Math.abs(p.y-room.st.y)<.04,['terrain leak',goal]);
    }
    assert(false,['blocked',goal]);
  }
  // Check the visible, fully blended skeleton. The collision capsule alone
  // can land correctly while the sandals still pass through the sandstone.
  const B=G.HBI;
  function contact() {
    function sole(bone) {
      const w=p.rig.world[bone],base=w[13]-.072*w[5]-p.y;
      return Math.min(base-.052*w[9],base+.174*w[9]);
    }
    return Math.min(sole(B.footL),sole(B.footR));
  }
  function taps(i,fps,steer){
    const t=stones[i],X=t[0]+room.st.x,Z=t[1]+room.st.z;
    if(steer)cam.yaw=Math.atan2(p.x-X,p.z-Z)+(i%2?.17:-.18);
    const button=way=>btnJump.dispatchEvent(new PointerEvent('pointer'+way,{pointerId:1,pointerType:'touch',bubbles:true}));
    button('down');if(!steer)button('up');
    let air=0,lead=0,spread=0,hits=0;
    for(let j=0;j<fps*1.5;j++){
      if(steer&&j===Math.ceil(fps*.105))button('up');
      const before=[cam.x,cam.y,cam.z];
      tick(1,steer,fps);
      const travel=Math.hypot(cam.x-before[0],cam.y-before[1],cam.z-before[2]);
      if(!steer && j>0)assert(travel*fps<16,['lens snapped in flight',i,fps,j,travel]);
      const v=p.pst.flight;
      if(v?.touch)hits++;
      if(p.leap)assert(c.nextStone()===i&&c.onStones(),['midair map jumped backwards',i,c.nextStone()]);
      if(p.grounded&&p.jumpLoad){assert(v?.wind,['no counter movement',i,j]);continue;}
      if(p.grounded&&j>0)break;
      assert(!!v && (!lead || lead===v.lead),['changed legs in the air',i,j]);
      lead=v.lead;
      const l=p.rig.world[B.handL],r=p.rig.world[B.handR];
      spread=Math.max(spread,Math.hypot(l[12]-r[12],l[14]-r[14]));
      air++;
      assert(cam.y-p.y<4.6 && cam.y<room.ceiling(cam.x,cam.z),['jump lens',i]);
    }
    assert(spread<1.065 && Math.abs(contact())<.021,['landing pose',i,spread,contact()]);
    const first=p.rig.world[B.pelvis][13];
    let lowest=first;
    for(let j=0;j<Math.ceil(fps*.32);j++){
      tick(1,0,fps);
      if(p.pst.flight?.touch)hits++;
      if(j/fps<.2)assert(Math.abs(contact())<.027,['lost contact',fps,i,j,contact()]);
      lowest=Math.min(lowest,p.rig.world[B.pelvis][13]);
    }
    assert(hits===1&&first-lowest>.024,['weight transfer',fps,i,hits,first-lowest]);
    assert(air>2&&p.grounded&&Math.abs(p.y-room.st.y-t[3])<.03&&Math.hypot(p.x-X,p.z-Z)<.45,['missed stone',i,fps]);
    assert(c.onStones()&&document.getElementById('compass').hidden,'exit arrow on the course');
    assert(c.nextStone()===(i===20?-1:i+1),'map destination after landing');
    if(i===13){
      const pts=c.focusSteps(),end=stones[16],dest=pts?.at(-1);
      assert(dest && Math.hypot(dest[0]-room.st.x-end[0],dest[1]-room.st.z-end[1],dest[2]-room.st.y-end[3])<.01,
        'focus did not reach the third landing');
      assert(pts.every(pt=>pt[2]>=p.y-.01),'focus fell down the shaft');
    }
    return t[3];
  }
  function run(fps,steer){
    walk([0,11.7],.29);cam.yaw=Math.PI;
    let i=0;
    for(;i<stones.length;i++)taps(i,fps,steer);
    assert(s.flags.cvLedge===13&&s.flags.cvJumpTop,'missing ledge');
    return [i,p.y-room.st.y];
  }
  function exitMap(){
    const original=JSON.stringify(s.wp);
    u.bigMap();tick(3);
    assert(G.CaveAtlas.isOpen()&&!G.FieldMap.active,'surface map inside');
    bmZi.click();bmMe.click();tick(3);
    G.CaveAtlas.tap(room.st.x,room.st.z);
    assert(g.target()?.cavern && JSON.stringify(s.wp)===original,'overwrote surface navigation');
    if(room.jump&&c.onStones()){
      bmX.click();tick(8);
      assert(!document.getElementById('compass').hidden&&g.target().cavern,'lost a manual pin');
      u.bigMap();tick(3);
    }
    cvDoor.click();tick(24);
    assert(!G.CaveAtlas.isOpen()&&!u.busy(),'map still open');
    assert(Math.abs(p.z-room.st.z-room.exit[1])<1.8,'missed exit');
    leave();
  }
  function traverse(id,points){
    const start=enter(id);
    const before=s.silver;
    for(const goal of points)walk(goal);
    walk(room.loot.at,.91);
    const action=id==='sage'?'cvPotSage':id==='echo'?'cvNote':'cvLoot';
    if(id==='echo')use(action,62);
    else {
      assert(key()===action,'wrong container');
      g.pressAction();
      let closest=1e6;
      for(let i=0;i<83;i++){
        tick(1);
        if(!p.caveContainer||p.actT/p.actDur<.45||p.actT/p.actDur>.56)continue;
        const goal=G.Rockwork.grip(p,room),b=p.rig.world[G.HBI.handL];
        const d=Math.hypot(...goal.map((v,j)=>v+[p.x,p.y,p.z][j]-b[j+12]+.093*b[j+4]));
        closest=Math.min(closest,d);
      }
      assert(closest<.125,['missed lid',id,closest]);
      assert(s.flags['cvLoot_'+id]&&s.silver>before,'no loot');
      assert(key()!==action,'duplicate reward');
    }
    return [start,s.silver-before,c.pieces()];
  }
  function resume(legacy=false){
    g.save(true);const old=room;
    if(legacy){
      const raw=g.readSlot('joseph');delete raw.player.cavern;
      localStorage.setItem(g.saveKey('joseph'),JSON.stringify(raw));
    }
    g.start('joseph',false);s=g.S();
    assert(g.inCave()&&c.current().id===old.id,'lost cave');
    assert(cam.y-p.y<5&&cam.y>p.y-.4,'load camera');
    tick(12);return inside();
  }
  function angles(){
    const sample=Object.values(room.CH).map(q=>q.slice(0,2));
    for(const [a,b] of room.TU){
      const [x,z]=room.CH[a],[X,Z]=room.CH[b];
      for(const v of [.25,.5,.75])sample.push([x+(X-x)*v,z+(Z-z)*v]);
    }
    if(room.jump)sample.push(...stones);
    let high=0,count=0;
    for(const [x,z] of sample){
      p.x=room.st.x+x;p.z=room.st.z+z;p.y=ep.floor(p.x,p.z,s);p.airTop=p.y;
      for(const pitch of [-.32,.14,.64]){
        for(let a=0;a<40;a++){
          cam.yaw=2*Math.PI*a/40;cam.pitch=pitch;g.snapCam();
          assert(cam.y<room.ceiling(cam.x,cam.z)&&cam.y-p.y<5&&cam.y>=room.st.y+.25,
            ['bad lens',room.id,x,z,pitch,a,cam.x,cam.y,cam.z]);
          high=Math.max(high,cam.y-p.y);count++;
        }
      }
    }
    return [room.id,count,high];
  }
  const quick=()=>u.fade=(mid,end)=>{mid?.();end?.()};
  Object.assign(window,{g,p,c,u,ep,cam,key,stat:()=>s,active:()=>room,approach,use,inside,enter,leave,tick,walk,
    run,taps,exitMap,traverse,resume,angles,quick,check:assert,paint:()=>{render.call(G.R,...frame);return view.width;}});
  return true;
}"""


def check(page, port):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda m: errors.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None)
    page.route("https://fonts.**", lambda r: r.abort())
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
        let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=1&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    run=page.evaluate
    run(BOOT)
    # One real crossing with all timers. Fast-forward the curtain for repeat trials.
    assert run("approach('hidden')")!='cvInhidden'
    assert run("approach('fox')")=='cvInfox'
    run("""()=>{
      const s=stat();s.wp={x:111,z:145,n:'야곱의 장막'};
      g.npcFollow('cvBoy',true);
      const t=c.list.find(k=>k.id==='fox').st;
      window.animal=G.Combat.spawn('wolf',t.x,t.z,{special:true});
      use('cvInfox',31);
    }""")
    page.wait_for_function("g.inCave()&&!u.busy()")
    print("Inside",run("tick(24);inside()"),flush=True)
    assert run("paint()>0 && g.ctx()?.key!=='cvOut' && stat().flags.cvWait.includes('cvBoy')")
    assert run("!G.Combat.wild().includes(animal)&&animal.st!=='gone'")
    assert run("!G.Seam.holding && !document.body.classList.contains('seam')")
    page.locator('#minimap').tap()
    page.wait_for_function('G.CaveAtlas.isOpen()')
    assert run("!cvDoor.disabled")
    page.locator('#cvDoor').tap()
    page.wait_for_function("!u.busy()")
    run("tick(24);use('cvOut',8)")
    page.wait_for_function("!g.inCave()&&!u.busy()")
    assert run("tick(15);p.follow.some(n=>n.id==='cvBoy')&&stat().wp?.x===111&&!G.CaveAtlas.isOpen()")
    run("g.npcFollow('cvBoy',false);quick();")
    routes={'sage':'BCFDE','fox':'BCDCE','quarry':'BCE','echo':'BC'}
    for name,seq in routes.items():
        result=run('args=>traverse(...args)',[name,list(seq)])
        if name=='echo':
            for _ in range(12):
                if not run("u._bf.dialog"):break
                page.wait_for_timeout(305)
                run("u.advance();tick(3)")
            assert run('stat().flags.cvEcho')
        print("Loot",name,result,flush=True)
        assert run('c.pieces()')==list(routes).index(name)+1
        assert run('G.CaveAtlas.path(active().st.x,active().st.z+active().exit[1]).length')>=2
        run("exitMap()")
    assert run("approach('hidden')")!='cvInhidden'
    for fps,steer in [(24,.92),(30,0),(60,1),(120,0)]:
        run("enter('jump')")
        if fps==60:
            run("stat().tools.staff=true;g.hold('staff',true)")
        elif fps==120:
            run("stat().tools.torch=true;g.hold('torch',true);G.Chem.torchT=150")
        path=run("args=>run(...args)",[fps,steer])
        if fps in (60,120):
            assert run('g.hand()')==('staff' if fps==60 else 'torch')
            run("g.hold(null,true)")
        print("Stones",fps,path,flush=True)
        assert path[0]==21 and abs(path[1]-11.78)<.02
        if fps==24:
            for old in (True,False):
                data=run('old=>resume(old)',old)
                assert abs(data[1]-11.78)<.02 and data[2]=='cvLoot',data
            run("use('cvLoot',70)")
            assert run("c.pieces()===5&&stat().flags.cvLoot_jump")
            assert run("G.MapFog.state(c.list.find(k=>k.id==='hidden'))==='heard'")
        if fps==30:
            hp=run("stat().hero.hp")
            run("cam.yaw=0;tick(26,1);tick(58);use('cvRest',35)")
            assert run("stat().hero.hp") == hp
            assert abs(run("p.y-active().st.y")-7.88)<.02
        else:
            rope=run("""()=>{
              cam.yaw=0;
              for(let i=0;i<14&&key()!=='cvRope';i++)tick(1,.72);
              tick(4);use('cvRope',1);
              let dy=0,d=0;
              for(let j=0;j<300&&p.climb;j++){
                const [x,y,z]=[p.x,p.y,p.z];tick(1);
                d=Math.max(d,Math.hypot(p.x-x,p.z-z));dy=Math.max(dy,Math.abs(p.y-y));
              }
              tick(12);return [d,dy,!!p.climb,p.y-active().st.y];
            }""")
            assert rope[0]<.21 and rope[1]<.24 and not rope[2] and abs(rope[3])<.03,rope
        run("exitMap()")
    assert run('''()=>{
      const b=document.createElement('div');u.extraTabs.find(a=>a.k==='cavemap').render(b);
      b.querySelector('[data-chamber=hidden]').click();tick(4);
      const f=G.FieldMap.active&&fmCard.textContent.includes('잊힌 곳간 굴');
      bmX.click();return f;
    }''')
    print("Vault",run("traverse('hidden',['B','C','D'])"),flush=True)
    assert run("stat().flags.cvLoot_hidden && c.pieces()===5")
    run("exitMap()")
    total=0
    for name in ['sage','fox','jump','echo','quarry','hidden']:
        run("id=>enter(id)",name)
        info=run("angles()")
        print("Orbit",info,flush=True)
        total+=info[1]
        run("exitMap()")
    assert total==13080,total
    run("enter('sage');stat().q.kMet=1;G.Life.accept('k_crystal')")
    for i,at in enumerate([[-15,23],[-8.4,30.4],[23.8,43]]):
        run("""([i,pt])=>{
          const a=active(),b=g.target();
          check(Math.hypot(b.x-a.st.x-pt[0],b.z-a.st.z-pt[1])<1,'wrong stone');
          p.x=a.st.x+pt[0];p.z=a.st.z+pt[1];tick(16);use('cry'+i,61);
        }""",[i,at])
        assert run("g.inv('crystal')")==i+1
    # A pre-fix slot closed while the grinding shot was playing.
    state=run("""()=>{
      delete stat().inv.crystal;
      p.x=active().st.x+1.4;p.z=active().st.z+43.7;tick(10);resume(true);
      const before=g.inv('crystal');use('vqR0',50);g.save(true);
      return [before,g.readSlot('joseph').inv.crystal,u.mgActive()];
    }""")
    assert state==[3,3,True],state
    assert not errors,errors[:4]
    # Trigger a surface announcement immediately before a crossing. It must
    # leave room for an actual underground reward, then wait for daylight.
    page.reload()
    page.wait_for_selector('#eps:not(.wait) button')
    assert run("G.Game.hasSave('joseph',1)&&!G.Game.hasSave('joseph',2)")
    run('G.Game.setSlot(2)')
    run(BOOT)
    run("""()=>{
      quick();approach('jump');/* held shut: the title's own timer may not open it before the crossing */Object.defineProperty(u,'titleWait',{configurable:true,get:()=>true,set(){}});
      u.pop('꿈 앨범에 새 그림','지상에서 받은 소식','star');
      u.help('outsideTest','밖에서','지상에서 하는 일');
      u.featCard('outsideLesson',{n:'지상에서 쓸 도구',d:'야외 도구입니다.'});
      use('cvInjump',55);
      Object.defineProperty(u,'titleWait',{configurable:true,writable:true,enumerable:true,value:false});tick(12);
      // This separate milestone timer used to notice all seven pictures
      // after the scene changed, even with no outstanding dream cards.
      const s=stat();s.flags.trail={};
      G.Trail.check();
      check(!Object.keys(s.flags.trail).length,'achievement fired underground');
      u.pop('동굴 지도 조각','조각 1/5','star');
    }""")
    page.wait_for_function("document.getElementById('popBox').textContent.includes('조각 1/5')")
    page.wait_for_timeout(3030)
    surface=run("""()=>{
      tick(4);const msg=document.getElementById('popBox').textContent;
      return [msg.includes('지상'),msg.includes('오늘 저녁'),u.seenLesson('outsideTest'),
              u.seenLesson('feature/outsideLesson'),stat().flags.feastNotice===stat().day,
              !!stat().flags.trail.album];
    }""")
    assert not any(surface),surface
    run('exitMap()')
    page.wait_for_function("document.getElementById('popBox').textContent.includes('지상에서 받은 소식')")
    assert not errors,errors[:4]
    print("No surface notices underground. Manual pins stayed visible.",flush=True)
    print("PASS Six caves, 84 jumps, 13,080 views and legacy save recovery",flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(44000)
        check(page,server.server_port)
        page.close()
        browser.close()
        server.shutdown()
