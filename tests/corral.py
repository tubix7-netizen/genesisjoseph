"""Walk both faces of each corral. Shearing and water use the real save format."""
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
      const g=G.Game,P=g.P,s=g.S(),w=g.W();
      s.done=true;s.step="j_end";s.flags.freeIntro=1;s.flags.dlcCanaan=1;s.time=14;
      const ready=async()=>{
        for(let i=0;i<200&&G.Beast.busy();i++)await new Promise(r=>setTimeout(r,30));
        if(G.Beast.busy())throw Error('animal file timed out');
        stepFrames(2);
      };
      Object.assign(window,{g,P,s,w,ready});
      await ready();
    }""")
    gates=run("""()=>{
      const out=[];
      for(const [i,a] of G.GATES.entries())for(const dir of [-1,1]){
        const dx=Math.sin(a.a),dz=Math.cos(a.a);
        const fromGate=()=>((P.x-a.x)*dx+(P.z-a.z)*dz)*dir;
        gotoPoint(a.x+dir*dx*1.394,a.z+dir*dz*1.394,a.a+(dir>0?0:Math.PI));
        stepFrames(6);
        if(g.ctx()?.key==='gate'||!a.col.on)throw Error('unexpected gate action '+i);
        stepFrames(8,-.72);
        if(!a.col.on||a.open>0)throw Error('opened before contact '+i);
        stepFrames(56,-.72);
        if(a.col.on||a.open<1.68)throw Error('failed approach '+i);
        if(fromGate()>-.91)throw Error('blocked '+i+','+dir);
        stepFrames(35,-.72);stepFrames(55);
        if(!a.col.on||a.open!==0)throw Error('stuck open '+i);
        out.push([i,dir]);
      }
      return out;
    }""")
    assert len(gates)==8,gates
    print("Opened, crossed and re-latched each way",gates,flush=True)
    assert run("""async()=>{
      const pen='pcattle',h=g.herd(pen),basin=w.markers.basins.find(a=>a.id===pen);
      g.addAnimal(pen,'sheep','spotted',0,8);
      g.addAnimal(pen,'sheep','plain',0,1);
      const adult=()=>g.ENT.animals.find(a=>a.pen===pen&&a.sp==='sheep'&&a.pat==='spotted');
      const baby=()=>g.ENT.animals.find(a=>a.pen===pen&&a.sp==='sheep'&&a.pat==='plain');
      const coatState=()=>[adult().mesh.coat.clip,baby().mesh.coat.clip,!!h.wool,g.inv('wool')-before];
      const before=g.inv('wool');
      Object.assign(window,{h,pen,basin,baby,adult,coatState});
      h.trough=0;s.water=4;
      gotoPoint(9,73.61);stepFrames(63);
      await ready();
      return [g.ctx()?.key,w.markers.basins.length,basin.level<.03,...coatState()];
    }""")==['basin:pcattle',3,True,0,0,False,0]
    run("g.pressAction();stepFrames(8)")
    assert run("h.trough===0&&s.water===4")
    assert run("""()=>{
      stepFrames(94);
      return [h.trough,s.water,Math.round(basin.level),P.act];
    }""")==[4,0,4,None]
    print('Poured a jar. The water rose from 0 to 4',flush=True)
    run("""()=>{
      s.tools.shears=false;h.wool=true;g.penAction(pen,'shear');
    }""")
    assert run('coatState()')==[0,0,True,0]
    assert run("""async()=>{
      s.tools.shears=true;g.penAction(pen,'shear');
      await ready();stepFrames(4);
      return [P.act,...coatState()];
    }""")==['shear',0,0,False,2]
    after=run('stepFrames(35);[P.act,...coatState(),adult().nextCoat?.wait,adult().record]')
    assert after[:5]==[None,2,0,False,2],after
    assert run("""()=>{
      g.penAction(pen,'shear');g.save(true);
      const saved=JSON.parse(localStorage.getItem('genesisSave_joseph'));
      return [saved.herds.pcattle.list.slice(-2),...coatState()];
    }""")==[[['sheep','spotted',0,8,2],['sheep','plain',0,1]],2,0,False,2]
    assert run("""async()=>{
      g.start('joseph',false);await ready();
      return [adult().mesh.coat.clip,baby().mesh.coat.clip,G.GATES.length];
    }""")==[2,0,4]
    growth=run("""async()=>{
      const h=g.herd(pen),out=[];
      for(const n of [0,7,7]){
        // A calf born in the night can raise what the herd eats by a portion.
        h.trough=n;h.hay=8;g.newDay();await ready();
        out.push([!!h.happyToday,adult().mesh.coat.clip,!!h.wool]);
      }
      return out;
    }""")
    assert growth==[[False,2,False],[True,1,False],[True,0,True]],(growth,run("[s.day,s.weather,s.step,h===g.herd(pen),JSON.stringify(g.herd(pen))]"))
    print('Sheared the adult only. Save/load, missed water and two days of growth passed',flush=True)
    assert not errors,errors[:4]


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
