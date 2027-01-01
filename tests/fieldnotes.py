"""Drive the actual mobile controls with a disposable browser and real rigs.
Run like streets.py. A sighting requires a clear line through the current scene.
"""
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
      const g=G.Game,P=g.P,s=g.S(),U=G.UI,st=G.Stalk,L=G.Scout,T=G.TrailBook,C=g.CAM;
      s.step='p_road';s.done=false;s.time=12;gotoPoint(192,167.78);stepFrames(18);
      const sheep=g.ENT.animals[1];
      const turn=(o,n=25)=>{
        while(n-->0){
          const m=o.rig.world[0];
          C.yaw=Math.atan2(P.x-m[12],P.z-m[14]);
          C.pitch=Math.atan2(P.y+(P.crouch?.976:1.536)-m[13],Math.hypot(P.x-m[12],P.z-m[14]));
          stepFrames(1);
        }
        return L.current?.sp||'';
      };
      const saved=()=>JSON.parse(localStorage.getItem('genesisSave_joseph'));
      Object.assign(window,{g,P,s,U,L,T,st,C,sheep,turn,saved});
      for(let i=0;i<200&&G.Beast.busy();i++)await new Promise(r=>setTimeout(r,30));
    }""")
    # A short tap should still open the map. Holding must not trigger both.
    dev=page.context.new_cdp_session(page)
    def fire(t,*xy):
        dev.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[
            {'x':x,'y':y,'id':i} for i,(x,y) in enumerate(xy)]})
    def mid(selector):
        b=page.locator(selector).bounding_box()
        assert b,selector
        return b['x']+b['width']/2,b['y']+b['height']/2
    m=mid('#minimap')
    page.touchscreen.tap(*m)
    assert run("!bigmap.hidden&&!L.on")
    page.keyboard.press("m")
    run('stepFrames(3)')
    fire('touchStart',m)
    page.wait_for_timeout(590)
    fire('touchEnd')
    assert run('L.on&&bigmap.hidden')
    # Exercise the real mesh under the aim point. The goat's flank lies
    # closer than a sheep whose body centre is exactly on the optical axis.
    overlap=run("""()=>{
      turn(sheep,39);
      const {yaw,pitch,y}=C; C.yaw=0;C.pitch=0;C.y+=6;
      const make=(sp,d,x)=>{
        const animal=g.ENT.animals.find(a=>a.sp===sp),b=G.AB[sp],r=new G.Rig(b);
        r.update(G.m4trs(G.m4(),C.x+x,C.y-b[0][3],C.z-d-b[0][4],0,0,0,1,1,1));
        return {mesh:animal.mesh,bones:r.bones};
      };
      const rear=make('sheep',6,0),front=make('goat',4,.077);
      const look=a=>{L.frame({skinned:a},.095);return L.current?.sp};
      const views=[look([rear,front]),look([front,rear]),look([rear,make('goat',4,2)])];
      Object.assign(C,{y,yaw,pitch});stepFrames(4);return views;
    }""")
    assert overlap==['goat','goat','sheep'],overlap
    assert run("""()=>{
      const here=g.ENT.animals.filter(a=>a.near&&a.sp==='sheep');
      here.sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
      for(const a of here)if(turn(a,39)==='sheep'&&!watchSave.disabled){window.sheep=a;return true}
      return false;
    }""")
    assert run('P.sk.sight>.98 && !watchSave.disabled')
    run("""()=>{const o=L.current;window.wall=g.W().addCol({
      w:8,d:.55,a:.2,x:(C.x+o.x)/2,z:(C.z+o.z)/2,y0:-90,y1:90
    });stepFrames(9);}""")
    assert run('!L.current&&watchSave.disabled')
    run('L.snap();wall.on=false')
    assert run("!s.watch?.sheep")
    fire('touchStart',(135,291),(241,292))
    fire('touchMove',(94,291),(283,292))
    fire('touchEnd')
    print('pinch',run('L.zoom'),flush=True)
    assert run('L.zoom')==3.5
    assert run('turn(sheep)')=='sheep'
    page.locator('#watchSave').tap()
    assert run("L.on&&saved().watch.sheep.n===1")
    assert run("photo().length>7600&&G.R.gl.getError()===0")
    run('L.snap()')
    assert run('s.watch.sheep.n')==1
    page.locator('#watchLow').tap()
    assert run('stepFrames(18);!!P.crouch')
    x,y=mid('#watchStep')
    fire('touchStart',(x,y))
    fire('touchMove',(x,y-50))
    info=run("""()=>{const a=P.z,b=P.x,u=g.INPUT.my;stepFrames(34,null);
      return [u,Math.hypot(P.z-a,P.x-b),!!L.on,P.spd,P.x,P.z,P.crouch]}""")
    fire('touchEnd')
    print('walk',info,flush=True)
    assert -1.01<info[0]<-.5 and .07<info[1]<.92 and info[2]
    assert run("!g.INPUT.mx&&!g.INPUT.my")
    page.locator('#watchBack').tap()
    assert run("stepFrames(28);!L.on&&!L.k&&!(P.sk.sight>.005)&&C.fov>.7")
    print('touch and visibility ok',flush=True)
    run("""async()=>{
      if(P.crouch)G.Vitals.crouch();
      s.step='j_end';s.done=true;s.flags.freeIntro=1;s.flags.dlcCanaan=1;
      gotoPoint(205,108);
      const a=window.a=G.Combat.spawn('gazelle',210,95);
      stepFrames(21);
      for(let k=0;k<130&&G.Beast.busy();k++)await new Promise(r=>setTimeout(r,30));
      window.print=st.prints.find(q=>q.a===a.id);
    }""")
    print('wild',run("[a.id,a.x,a.z,st.prints.length,print?.sp,!!a.sk]"),flush=True)
    assert run("print?.sp==='gazelle'")
    run('st.read(print)')
    assert run("!s.watch.gazelle && s.flags.fieldTracks.gazelle && T.points(s).some(q=>q.sp==='gazelle')")
    page.keyboard.press('z')
    assert run("turn(a,50)")=='gazelle'
    page.keyboard.press('e')
    assert run('!!saved().watch.gazelle.followed')
    assert run("""()=>{const x=s.watch.gazelle.last.x;a.x+=17;
      return T.points(s).find(v=>v.n==='가젤을 본 곳').x===x;}""")
    page.keyboard.press('i')
    assert run('!L.on&&!!document.querySelector(".folioGrid")')
    assert run("Array.from(document.querySelectorAll('.folioTabs button')).every(v=>v.offsetHeight>32)")
    page.wait_for_timeout(740)
    assert run("""()=>{const c=document.querySelector('.folioFigure canvas');
      return c?.width>270&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(u=>u>0)}""")
    card=page.locator('.folioStudy').filter(has_text='가젤').first
    size=card.locator('.folioScale')
    assert run("s.watch.gazelle.last.scale>0.84&&s.watch.gazelle.last.scale<1.16")
    size.tap()
    assert 'cm' in card.locator('.folioMeasure').inner_text()
    assert size.get_attribute('aria-pressed')=='true'
    assert card.locator('canvas').evaluate('''el=>{
      const c=el.getContext('2d'),d=c.getImageData(0,0,el.width,el.height).data
      let l=0,r=0;
      for(let i=0;i<d.length;i+=4)if(d[i+3]>224)(i/4%el.width<el.width*.47)?l++:r++;
      return l>520&&r>420;
    }''')
    size.tap()
    assert not card.locator('.folioMeasure').inner_text()
    page.locator('.folioTabs [data-sel=prints]').tap()
    assert '가젤' in page.locator('.folioGrid').inner_text()
    page.locator('.folioTabs [data-sel=all]').tap()
    page.locator('.folioRoute').first.tap()
    assert run("stepFrames(9);!bigmap.hidden&&fmCard.innerText.includes('가젤을 본 곳')")
    page.keyboard.press('m')
    assert run("""()=>{const x=s.watch.gazelle.last.x;
      g.start('joseph',false);stepFrames(4);
      return !L.on&&!T.follow&&g.S().watch.gazelle.last.x===x;}""")
    print('field notes, tracks, map and saved location ok',flush=True)
    assert not errors, errors[:5]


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
