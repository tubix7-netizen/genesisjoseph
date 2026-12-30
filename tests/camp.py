"""Right rail layout and seats actually occupied by the player or an approaching guest."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

LAYOUT="""scale=>{
  document.documentElement.style.setProperty('--uik',scale);
  for(const e of [tripBtn,climChip,mapwrap])e.hidden=false;
  document.body.classList.remove('tdOn','first');
  climChip.innerHTML='<b class="w">따뜻함 4분</b><b class="r">젖음</b>';
  const rect=e=>e.getBoundingClientRect(),d=()=>rect(climChip).top-rect(tripBtn).bottom;
  G.Rail.lay();
  const out=[rect(mapwrap).width,rect(tripBtn).height,rect(climChip).height,d(),rect(climChip).right-innerWidth];
  const y=rect(climChip).top;
  tripBtn.hidden=true;G.Rail.lay();out.push(y-rect(climChip).top);
  tripBtn.hidden=false;G.Rail.lay();out.push(d());
  return out.map(v=>+v.toFixed(2));
}"""

DINNER="""()=>{
  const g=G.Game,P=g.P,s=g.S(),b=G.Base,r=G.Seats,sv=G.Savor;
  s.step='p_provision';s.done=false;s.time=17;s.flags.firstDone=true;g.SET.prDone=true;
  gotoPoint(177.11,153.76);
  const j=g.npc('jacob'),f={x:176,z:153},chair={x:177.11,z:153.76,a:0,stool:true};
  const at=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
  const check=(x,m)=>{if(!x)throw Error(JSON.stringify(m))};
  check(j.vis&&b.cur()?.id==='hebron',['camp',s.step,b.cur()?.id,j.vis]);
  const ring={f,a0:0,come:[],seats:[]};
  check(!r.reserve(j,chair),'Jacob sat on Joseph');
  const alt=r.pick(ring,0,j);
  check(alt&&at(alt,P)>.75,'no spare log');
  gotoPoint(179,156);
  check(r.reserve(j,chair),'cannot reserve empty log');
  gotoPoint(177.11,153.76);
  const seat=sv.settle();
  check(at(P,chair)>.75,['Joseph took a reserved log',seat,P.x,P.z]);
  r.leave(j);
  gotoPoint(177.11,153.76);
  check(sv.settle()&&at(P,chair)<.1,'vacant log stayed reserved');
  // The delayed arrivals used to choose a seat before the meal and
  // unconditionally snap to it even if it had since been occupied.
  const spot=r.near(f)[0];
  s.time=18.69;
  g.teleport(spot.x,spot.z,Math.PI);P.vx=P.vz=0;
  const seated=sv.play('x_fig_grapes',null,{ate:true});
  check(sv.on&&!sv.q.hot,'fresh fruit steaming during the meal');
  check(seated&&sv.on&&sv.q.seat,['eat',seated,g.cineOn,G.UI.busy(),P.x,P.z]);
  b.gather();
  let count=0,closest=100,meal=0,pending=0,pair=null;
  for(let i=0;i<730;i++){
    stepFrames(1);
    if(sv.on)meal++;
    const used=[P];
    for(const n of Object.values(g.ENT.npcs)){
      if(!n.vis||n.d.animal)continue;
      if(n._chair){pending++;check(at(P,n._chair)>.75,['double booking',n.id]);}
      if(n._eve||n.act==='stoolWarm'){
        for(const q of used)if(at(n,q)<closest){
          closest=at(n,q);pair=[n.id,q.id,i,n.x,n.z,q.x,q.z,n._benchSlide?.spot];
        }
        used.push(n);count++;
      }
    }
  }
  check(meal>15&&pending&&count&&closest>.67,['seat distances',meal,pending,count,closest,pair]);
  b.scatter(false);stepFrames(3);
  check(!Object.values(g.ENT.npcs).some(n=>n._eve||n._benchSlide||n._chair),'stale chair');
  return [meal,pending,count,closest];
}"""

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        p=browser.new_page(viewport={'width':420,'height':751},is_mobile=True,has_touch=True,locale='ko-KR',service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
          let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
        p.route("https://fonts.**",lambda r:r.abort())
        p.goto(f'http://127.0.0.1:{server.server_port}/?sw=0&mw=0')
        p.wait_for_selector('#eps:not(.wait) [data-start]')
        p.evaluate(BOOT)
        for w,h in [(1366,768),(912,366),(420,751),(320,568)]:
            p.set_viewport_size(dict(width=w,height=h))
            for scale in (1,1.16,.85):
                row=p.evaluate(LAYOUT,scale)
                print('rail',w,h,scale,row,flush=True)
                assert min(row[:3])>0 and min(row[3],row[-1])>=4.5 and row[4]<=1 and row[5]>=26
        print('dinner',p.evaluate(DINNER),flush=True)
        assert not errors,errors
        browser.close()
        server.shutdown()
