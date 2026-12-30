"""Track the actual wool, wrist, fingers and camera during an animal greeting."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page, port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route('https://fonts.**',lambda r:r.abort())
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    run=page.evaluate
    run(BOOT.replace('Q.my=k;', 'if(k!=null)Q.my=k;'))
    run("""async()=>{
      const g=G.Game,P=g.P,s=g.S(),w=g.W(),B=G.HBI,C=g.CAM,h=g.herd('hebFlock');
      s.step="p_wake";s.done=false;s.time=11;
      h.list=[['sheep','plain',0,9]];g.refreshAnimals('hebFlock');
      const a=g.ENT.animals.find(a=>a.pen==='hebFlock');
      const x=194.87,z=170.81,y=w.heightAt(x,z);
      const place=async(sp='sheep',lamb=false,face=1.57,clip=0,dist=1.67)=>{
        a.sp=sp;a.mesh=g.animalMesh(sp,'plain',clip?{clip}:undefined);a.rig=new G.Rig(G.AB[sp]);
        a.record=[sp,'plain',0,lamb?1:9,clip];
        Object.assign(a,{x,y,z,face,lamb,tx:x,tz:z,wait:9,look:0,pace:0,speed:0,flee:0,turn:0,sk:null});
        P.magnet=null;G.Acts.stop();gotoPoint(x,z-dist,Math.PI);
        for(let j=0;j<300&&G.Beast.busy();j++)await new Promise(r=>setTimeout(r,25));
        stepFrames(7);
        return g.ctx()?.key;
      };
      Object.assign(window,{g,P,s,w,B,C,a,place});
      await place();
    }""")
    for sp,lamb,clip in [('sheep',0,0),('sheep',1,0),('sheep',0,1),('sheep',0,2),('goat',0,0),('goat',1,0)]:
        result=run("""async ([sp,lamb,clip])=>{
          let frames=0,min=1,max=-1,aim=0,gap=0,pressure=0,glance=0;
          const s0=s.flags.petted||0;
          for(const th of [1.571,0,3.14,-1.57,-2.31,-.34]){
            const key=await place(sp,lamb,th,clip);
            if(!key?.startsWith('pat:'))throw Error(key);
            g.pressAction();
            let n=0;
            while(P.magnet&&n++<82)stepFrames(1);
            if(P.emote?.k!=='pet'||P.petTarget!==a)throw Error('wrong target');
            let prev=null;
            for(let i=0;i<127;i++){
              stepFrames(1);
              const r=P.rig.world[B.handR],m=P.rig.world[B.head],e=P.emote;
              const v=[0,1,2].map(i=>r[12+i]+r[i]*.012-r[4+i]*.077);
              if(prev)gap=Math.max(gap,Math.hypot(...prev.map((x,j)=>v[j]-x)));
              prev=v;
              const pt=e?.brush;
              if(!pt||e.t<.82||e.t>2.15)continue;
              frames++;
              pressure=Math.max(pressure,a.sk?.brush?.[3]||0);
              glance=Math.max(glance,C.greeting?.k||0);
              const d=Math.hypot(v[0]-pt.x,v[1]-pt.y,v[2]-pt.z);
              const depth=G.Scout.intersect({mesh:a.mesh,bones:a.rig.bones},0,-1,1,0,
                {x:v[0],y:v[1]+.45,z:v[2]})-.45;
              min=Math.min(min,depth);max=Math.max(max,depth);
              const desired=[pt.x-m[12],pt.y-m[13],pt.z-m[14]];
              const dot=desired.reduce((s,d,i)=>s+d*m[i+8],0)/Math.hypot(...desired);
              aim=Math.max(aim,Math.acos(G.clamp(dot,-1,1))*180/Math.PI);
            }
            if(P.emote||a.pressure||C.greeting)throw Error('gesture not released');
          }
          return [s.flags.petted-s0,frames,min,max,aim,gap,pressure,glance];
        }""",[sp,lamb,clip])
        print(sp,lamb,clip,[round(x,4) if x is not None else None for x in result],flush=True)
        count,frames,lo,hi,look,travel,press,frame=result
        assert count==6 and frames>=228
        assert lo>-.019 and hi<.057 and look<48 and travel<.154
        assert frame>.96 and (press>.44 if sp=='sheep' and clip!=2 else press==0)
    assert run("""async()=>{
      await place();
      g.pressAction();stepFrames(2);stepFrames(7,.94);
      if(P.magnet||P.emote)return false;
      await place();g.pressAction();stepFrames(40);
      const before=C.yaw+C.greeting.turn*C.greeting.k;
      g.camDrag(4,0);stepFrames(1);
      if(!C.greeting.manual||Math.abs(G.angDiff(before,C.yaw))>.09)return false;
      stepFrames(107);
      g.SET.autoCam=false;
      await place();g.pressAction();stepFrames(52);
      if(!P.emote||C.greeting)return false;
      stepFrames(114);
      await place();
      a.z=167.21;a.tz=a.z;a.x=188;a.tx=188;
      gotoPoint(188,165.7,Math.PI);stepFrames(5);
      return !G.Flock.nearHand(P,a)&&!g.ctx()?.key.startsWith('pat:');
    }""")
    run('photo().length')
    print('Movement interrupt, camera handoff, manual framing and solid fence passed',flush=True)
    assert not errors,errors[:5]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(28000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
