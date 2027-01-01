"""Exercise standard mapping, dead zones, menu focus, cooking, riding and
loss of a virtual gamepad. This does not connect to any physical device."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      const virtual=window.pad0={mapping:'standard',connected:true,index:1,
        axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[null,virtual.connected?virtual:null]});""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT)
    state=run("""()=>{
      const g=G.Game,P=g.P,s=g.S(),U=G.UI;
      s.step='j_end';s.done=true;s.flags.freeIntro=1;s.time=11;s.flags.dlcCanaan=1;
      const setButton=(k,press)=>{pad0.buttons[k].pressed=press;stepFrames(1);};
      const tap=k=>{setButton(k,true);setButton(k,false);stepFrames(3);};
      const axis=(a,n)=>{pad0.axes.splice(0,4,...a);stepFrames(n);pad0.axes.fill(0);stepFrames(3);};
      Object.assign(window,{g,P,s,U,tap,setButton,axis});
      gotoPoint(101,190);stepFrames(6);
      return [document.hasFocus(),G.Pad.connected,G.Pad.active,g.mode];
    }""")
    print('standard mapping',state,flush=True)
    assert state==[True,True,False,'play']
    assert run("axis([.103,.075,.056,.043],12);!G.Pad.active")
    assert run("axis([0,-.93,.37,0],30);P.z<189.1&&Math.abs(g.CAM.yaw)>.096&&G.Pad.active")
    assert run("stepFrames(23); !g.INPUT.my && !g.INPUT.cx && P.spd<.1")
    run("tap(1)")
    assert run("!!P.crouch")
    run("tap(1);tap(11);stepFrames(23);")
    assert run("G.Scout.on&&!P.crouch")
    assert run("tap(5);G.Scout.zoom===3.5")
    assert run("tap(1);stepFrames(24);!G.Scout.on&&!G.Scout.k")
    assert run("tap(9);!panelWrap.hidden")
    assert run("tap(13);!!document.querySelector('#panelWrap .padCurrent')")
    assert run("tap(1);panelWrap.hidden")
    assert run("tap(8);G.FieldMap.active")
    assert run("tap(5);axis([.95,0,0,-.9],19);tap(0);!fmCard.hidden && G.FieldMap.active")
    assert run("tap(8);bigmap.hidden")
    print('move, camera, crouch, watch, inventory and map passed',flush=True)
    assert run("""()=>{
      const h=G.Hearth,oven=g.EP().stations.find(q=>q.id==='ovenCity');
      gotoPoint(-21.35,-59.11,Math.PI);
      const pick={meat:1};s.inv.meat=6;
      h.cook(pick,h.result(pick),oven);
      const r=window.recipe=h.KIT.R;cancelAnimationFrame(r.raf);
      for(let j=0;j<500&&r.s.kind!=='skewer';j++)r.step(.05);
      tap(0);tap(0);
      return r.sc===1&&!r.done;
    }""")
    assert run("tap(3);recipe.done && recipe.made===2")
    assert run("tap(0);!G.Hearth.KIT.R")
    print('cook with A, skip once and store passed',flush=True)
    result=run("""()=>{
      const rd=G.Ride;U.help=()=>{};gotoPoint(102.3,190);
      const mount=rd.add('horse','온유',101,190);mount.m.face=mount.face=Math.PI;
      stepFrames(6);rd.mount(mount);stepFrames(84);
      if(P.ride!==mount)throw Error('mount failed');
      const z=P.z;
      axis([0,-1,0,0],55);
      const v=rd.H.v;
      stepFrames(21);
      const k=rd.H.v;
      tap(0);stepFrames(19);const gear=rd.H.gear;
      tap(1);stepFrames(21);
      const stop=rd.H.v;
      rd.dismount(true);stepFrames(9);
      setButton(10,true);
      pad0.axes[1]=-1;
      stepFrames(19);
      pad0.connected=false;stepFrames(31);
      return [z-P.z,v,k,gear,stop,!!P.ride,G.Pad.active,P.spd,g.INPUT.my];
    }""")
    print('walk, release, go, brake, disconnect',result,flush=True)
    assert result[0]>1 and result[1]>1 and result[2:7]==[0,1,0,False,False] and result[7]<.1 and result[8]==0
    assert run("!!G.Audio.core()"), "gamepad did not prepare the audio buses"
    assert not errors,errors[:4]

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':950,'height':630},locale='ko-KR',service_workers='block')
        check(p,server.server_port)
        browser.close()
        server.shutdown()
