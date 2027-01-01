
"""Walk both hidden stories via movement inputs. Only the overworld approach is abbreviated.
Acknowledge dialogue and fades in-process, use actual action, camera, quest and save code.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright
BOOT="""()=>{
 const g=G.Game,P=g.P,U=G.UI,d=G.DLC,C=G.Cine,L=G.Life,E=g.EP(),i=g.INPUT;
 G.Title.solo=0;E.start.step='p_wake';g.start('joseph',false);
 G.R.render=()=>{};
 const s=()=>g.S();
 U.say=(a,b)=>{window.lines=a;a[a.length-1]?.choices?.[0]?.then?.();b?.()};
 U.narr=U.say;U.fade=(mid,end)=>{mid?.();end?.()};
 let t=performance.now();
 function sim(n=6,x=0,y=0){
  i.mx=x;i.my=y;
  while(n-->0)g.frame(t+=1000/30);
  i.mx=i.my=0;
  if(!P.rig.bones.every(Number.isFinite))throw Error('pose');
  return g.ctx()?.key;
 }
 const go=(x,z)=>{g.teleport(x,z,Math.PI);return sim()};
 const step=(path)=>{
  for(const [x,z] of path) {
   let limit=465;
   while(limit-->0){
    if(g.cineOn){C.skipAll();sim(12);}
    const vx=x-P.x,vz=z-P.z,l=Math.hypot(vx,vz),a=g.CAM.yaw;
    if(l<.32)break;
    const v=Math.min(1,l*.8)/l;
    sim(1,v*(vx*Math.cos(a)-vz*Math.sin(a)),v*(vz*Math.cos(a)+vx*Math.sin(a)));
   }
   if(limit<=0)throw Error('walk blocked '+JSON.stringify({x,z,p:[P.x,P.y,P.z],a:g.CAM.yaw,k:g.ctx()?.key,f:s().flags.st}));
  }
  return sim(12);
 };
 const use=()=>{g.pressAction();sim(10);if(g.cineOn)C.skipAll();return sim(8)};
 const state=()=>s().flags.st;
 const reload=()=>{g.save(true);g.start('joseph',false);return sim(15)};
 Object.assign(window,{g,U,E,P,d,C,L,s,sim,go,step,use,state,reload});
 s().time=11;s().step='c5_year1';sim(4);
 return [L.avail(s(),'pyrBell'),E.quests.river_pipes.when(s(),g),g.npc('pyrTraveller').vis];
}"""
def check(page,port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Failed to load' not in e.text else None)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r=page.evaluate
    def run(code,expected):
        actual=r(code)
        assert actual==expected,(code,actual,expected,r("[d.cur(),g.ctx()?.key,P.x,P.z,state(),g.cineOn,U.busy()]"))
    run(BOOT,[False,False,False])
    assert r("go(215.6,213.9)")!='ptSeam'
    run("s().step='j_end';s().done=1;s().q.goshen=1;go(-180.2,-134.6);[L.avail(s(),'pyrBell'),g.npc('pyrTraveller').vis]",[True,True])
    run("L.nearby(s(),['pyrBell','a','b','c','d'].map((id,d)=>({id,d}))).map(q=>q.id)",['a','b','c'])
    run("E.quests.g_story.when(s(),g)",False)
    run("Object.assign(s().side.done,{g_bread:0,g_benj:1});E.quests.g_story.when(s(),g)",True)
    assert r("go(-181.4,-175)")!='pyrInto'
    # Neri waits on the west road of the workers' village (he was moved out
    # of the lane where a house door stood at his elbow). Nothing solid may
    # stand on him, on the mason he brings home, or on the lamb.
    run("""(()=>{const W=g.W(),bad=[];
      for(const [id,x,z] of [['pyrTraveller',-181.2,-134.6],['pyrSaved',-182.7,-135.5],['pyrHomeLamb',-181.7,-133.05]]){
        const n=g.npc(id);if(Math.hypot(n.d.x-x,n.d.z-z)>.05)bad.push(id+' moved');
        for(const c of W.near(x,z)){if(!c.on||c===n.col)continue;const dx=x-c.x,dz=z-c.z;
          if(c.t==='b'?Math.abs(dx*c.ca-dz*c.sa)<c.hw+.3&&Math.abs(dx*c.sa+dz*c.ca)<c.hd+.3:Math.hypot(dx,dz)<(c.r||.3)+.3)bad.push(id+' in '+c.t);}}
      return bad;})()""",[])
    run("go(-180.2,-134.6);use();!!s().side.act.pyrBell",True)
    run("go(-181.4,-175)",'pyrInto')
    run("use();d.cur()",'lantern')
    run("step([[0,15.38],[-2.91,14.66],[-2.91,11.27]])",'bellRope')
    run("use();sim(35);state().ch",1)
    run("reload();[d.cur(),state().ch]",['lantern',1])
    run("step([[-2.88,10.15],[0,8.8],[0,1],[0,-7.6]]);sim(66)",'bellBreath')
    run("use()",'bellHelp')
    run("use();state().ch",3)
    run("step([[0,-3],[0,3]]);reload();state().ch",3)
    run("step([[0,8.6],[2.96,10.19],[2.96,14.24],[0,15.46],[0,22.2]]);sim(235)",'bellExit')
    run("use();[d.cur(),L.qOk(s(),'pyrBell')]",[None,True])
    run("go(-180.2,-134.6);const cost=s().silver;use();[s().silver-cost===G.Econ.boost(12),L.avail(s(),'pyrBell'),!!s().side.act.pyrBell]",[True,False,False])
    assert r("go(-181.4,-175)")!='pyrInto'
    print('PASS gated quest, first person descent, sheep, sick mason, both reloads and return',flush=True)
    run("go(214.6,211.3);step([[215.6,214.14]])",'ptSeam')
    run("use();[d.cur(),document.body.dataset.siq,!!state().seen]",['petra','1',False])
    run("step([[3,76],[-4,67],[-4,59],[4,50],[5,43],[-2,33],[0,24]]);!!state().seen",False)
    run("step([[0,18],[0,12]]);[!!state().seen,document.body.dataset.siq]",[True,'0'])
    run("step([[0,5],[-6,3],[-6,-6.5],[-22,-6.5],[-39,-6.5],[-39,-14.7]])",'ptLion')
    run("use();reload();[d.cur(),state().inlet,!!state().heard]",['petra',1,False])
    run("step([[-39,-6.5],[-9,-6.5],[-5,0],[0,2.31]])",'ptBasin')
    run("use();state().heard",1)
    run("step([[5,2],[5,-6.6],[20,-6.6],[39,-6.51],[39,-7.32]])",'ptTank')
    run("use();state().valve",1)
    run("step([[39,-6.6],[5,-6.6],[5,1],[0,2.31]])",'ptBasin')
    run("use();[state().ch,state().done]",[4,1])
    run("d.leave();sim();[s().flags.foundPetra,s().flags.dlcSt.petra.rewarded]",[1,1])
    run("use();[d.cur(),state().done]",['petra',1])
    run("d.leave();sim();s().flags.dlcIn",None)
    assert not errors,errors
    print('PASS hidden approach, winding trail, west before record, cistern, both ways, save, return')


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        page=b.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(18000)
        check(page,server.server_port)
        b.close()
        server.shutdown()
