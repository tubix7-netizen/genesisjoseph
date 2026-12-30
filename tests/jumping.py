"""Exercise Joseph's displayed skeleton and controller together in an isolated save."""
from caverns import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

TRIALS = r"""fps=>{
  const B=G.HBI,w=g.W(),input=g.INPUT;
  const press=type=>btnJump.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:4,bubbles:true}));
  const at=(x,z,a=0)=>{
    g.teleport(x,z,Math.PI+a);cam.yaw=a;cam.pitch=.09;g.snapCam();tick(25);
    check(!u.busy()&&!p.swim&&p.grounded,'not on dry ground');
  };
  const pos=(k,dy=0,dz=0)=>{
    const m=p.rig.world[B[k]];
    return [0,1,2].map(j=>m[12+j]+dy*m[4+j]+dz*m[8+j]);
  };
  const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  const footHeight=leg=>Math.min(...[-.052,.174].map(z=>{
    const [x,h,d]=pos('foot'+leg,-.072,z);
    return h-(p.onTerrain?w.heightAt(x,d):p.y);
  }));
  const trial=(action,warm)=>{
    const still=action==='idle'||action==='short',down=action==='down',stop=action==='brake';
    const dash=['dash','brake','down'].includes(action);
    const speed=still?0:action==='walk'?.38:1;
    const gear=action==='torch'||action==='staff'?action:null;
    if(gear)stat().tools[gear]=true;
    g.hold(gear,true);
    if(gear==='torch')G.Chem.torchT=150;
    if(down)at(100,174,Math.PI);else at(147,112);
    p.sprint=dash;p.stam=100;
    tick(Math.round(fps*warm),speed,fps);
    const start=pos('pelvis'),head=pos('head');
    let air=0,apex=0,hits=0,first,contact,lead,startJump,slip=0,split=0,sink=0,hand=0;
    press('down');if(action==='short')press('up');
    for(let f=0;f<fps*1.04;f++){
      if(f===Math.ceil(fps*.35))press('up');
      if(down&&f>fps*.20)input.mx=.91;
      tick(1,stop&&f>fps*.31?0:input.mx? .36:speed,fps);
      const k=p.pst.flight,hip=pos('pelvis');
      if(f===0){
        check(k&&p.vy>6.9&&!p.grounded,['delayed jump',action,fps]);
        check(Math.abs(hip[1]-start[1])<.048 && distance(pos('head'),head)*fps<11.6,['takeoff pop',action,fps]);
        lead=k.lead;startJump=p.y;
      }
      if(!p.grounded){
        check(k&&k.lead===lead,['swapped knees',action,fps,f]);
        air++;apex=Math.max(apex,p.y-startJump);
        const a=pos('shinL'),b=pos('shinR');
        split=Math.max(split,Math.hypot(a[0]-b[0],a[2]-b[2]));
        hand=Math.max(hand,Math.max(pos('handL')[1],pos('handR')[1])-pos('head')[1]);
        if(!down)check(Math.min(footHeight('L'),footHeight('R'))>-.041,['sunken launch',action,fps,f]);
      }
      if(k?.touch){
        hits++;
        first=hip[1];contact=pos(lead===1?'footL':'footR');
        const floor=Math.min(footHeight('L'),footHeight('R'));
        check(Math.abs(floor)<.031,['floating landing',action,fps,floor]);
        if(!down&&dash&&!stop){
          const delay=lead===1?footHeight('R'):footHeight('L');
          check(delay>.078,['lost passing stride',fps,delay]);
        }
      }
      if(contact&&k?.landed&&k.age<.116){
        sink=Math.max(sink,first-hip[1]);
        if(k.age<.08){
          const [x,y,z]=pos(lead===1?'footL':'footR');
          slip=Math.max(slip,Math.hypot(x-contact[0],z-contact[2]));
        }
      }
    }
    input.mx=0;
    check(hits===1&&air>fps*.2&&p.grounded,['landing count',fps,action,hits,air]);
    check(sink>.015,['stiff knees',fps,action,sink]);
    check(action==='short'?apex>.42&&apex<.49:apex>.95&&apex<1.04,['arc',action,fps,apex]);
    if(!gear)check(hand===0,['raised hands',fps,action,hand]);
    if(action==='dash')check(slip<.078&&split>.42,['skating',fps,slip,split]);
    if(gear)check(g.hand()===gear,'lost '+gear);
    return [action,air,+slip.toFixed(3)];
  };
  g.SET.autoCam=false;
  const results=['idle','short','walk','run','dash','brake','torch','staff','down'].map(k=>trial(k,1.1));
  results.push(trial('dash',.94),trial('dash',1.23));
  g.hold(null,true);
  return results;
}"""

LADDERS = r"""fps=>{
  const w=g.W(),B=G.HBI;
  const results=[];
  const height=k=>p.rig.world[B[k]][13];
  for(const [id,l] of w.ladders.entries()){
    const top=l.y0+l.h;
    g.teleport(l.x+.85*Math.sin(l.a),l.z+.85*Math.cos(l.a),l.a+Math.PI);
    cam.yaw=l.a;cam.pitch=.09;g.snapCam();
    tick(19);p.stam=100;
    check(key()==='ladder',['cannot approach',id,key()]);
    g.pressAction();
    let step=0,hand=0,lead=0,travel=0;
    for(let j=0;p.climb&&j<fps*7;j++){
      const h=height('pelvis');
      tick(1,1,fps);
      travel=Math.max(travel,Math.abs(height('pelvis')-h)*fps);
      const t=p.climb?.mantle;
      if(t>.18&&t<.4){
        const gap=Math.min(...['handR','handL'].map(k=>Math.abs(height(k)-top-.41)));
        if(gap<.10)hand++;
      }
      if(t>.52&&t<.66){
        if(Math.abs(height('footL')-height('footR'))>.10)lead++;
      }
      step++;
    }
    check(!p.climb&&step&&hand&&lead&&travel<6.5,['mount',id,step,hand,lead,travel]);
    check(Math.max(height('handL'),height('handR'))<height('head')-.23,['hands at exit',id]);
    tick(15);
    check(p.grounded&&Math.abs(p.y-top)<.023,['wrong deck',id,p.y,top]);
    check(key()==='ladderDown',['no return',id,key()]);
    g.pressAction();
    for(let j=0;p.climb&&j<fps*7;j++){
      const h=height('pelvis');
      tick(1,-1,fps);
      travel=Math.max(travel,Math.abs(height('pelvis')-h)*fps);
    }
    tick(10);
    check(!p.climb&&p.grounded&&Math.abs(p.y-l.y0)<.27&&travel<6.5,['dismount',id,p.y,l.y0,travel]);
    results.push([id,step,+travel.toFixed(2)]);
  }
  check(results.length>=7,'missing ladders');
  return results;
}"""

def check_page(page, port):
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("https://fonts.**",lambda r:r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=1&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    page.evaluate(BOOT)
    for fps in (30,60,24,120):
        print('jump',fps,page.evaluate(TRIALS,fps),flush=True)
        if fps in (30,60):
            print('ladder',fps,page.evaluate(LADDERS,fps),flush=True)
    assert not errors,errors

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        check_page(page,server.server_port)
        page.close()
        browser.close()
        server.shutdown()
