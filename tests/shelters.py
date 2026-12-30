"""A real entry, pickup, save and exit at each abandoned cottage, in the dark."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

CHECK = """()=>{
  const g=G.Game,H=G.Homes,D=H.doors,p=g.P;
  function check(ok,msg){if(!ok)throw Error(JSON.stringify([msg,p.x,p.y,p.z,g.ctx()?.key,g.S().flags.inHouse]));}
  check(H.retreats.length===2,'two abandoned cottages');
  g.SET.autoCam=false;
  const out=[];
  for(const [id,item,count] of [['oliveRuin','oil',1],['woolRuin','thread',2]]){
    const v=H.allV().find(v=>v.id===id),d=H.door(v,0),n=g.inv(item);
    g.S().time=22.45;
    for(let visit=0;visit<2;visit++){
      atHouse(id);
      check(g.ctx()?.key!=='house'&&D.threshold(d).solid,'button or open while idle');
      stepFrames(20,-.70);stepFrames(16);
      check(!D.pending()&&D.outside()&&!H.inside()&&!g.npc('hHost'),'unnecessary knock');
      const pos=[p.x,p.z];
      stepFrames(47,-.659);
      let h=g.S().flags.inHouse;
      check(h?.v===id&&h.inPlace&&h.t==='ruin'&&Math.hypot(p.x-pos[0],p.z-pos[1])<3.1,'wrong interior');
      if(!visit){
        check(g.ctx()?.key==='roadCache','missing supplies');
        const callback=g.ctx().fn;
        g.pressAction();
        stepFrames(2);
        check(!g.S().flags.retreats?.[id],'picked up too soon');
        stepFrames(72);callback();
        check(g.S().flags.retreats?.[id]&&g.inv(item)===n+count,'wrong amount');
        const x=p.x,z=p.z;
        g.save(true);g.start('joseph',false);stepFrames(8);
        h=g.S().flags.inHouse;
        check(h?.v===id&&H.inside()&&Math.hypot(p.x-x,p.z-z)<.14,'restore at cache');
        check(!g.npc('hHost')&&g.inv(item)===n+count,'saved contents');
      }
      check(g.ctx()?.key!=='roadCache'&&g.inv(item)===n+count,'duplicate');
      const dx=d.fx-p.x,dz=d.fz-p.z;
      g.CAM.yaw=Math.atan2(dx,dz);g.snapCam();
      stepFrames(85,.813);stepFrames(25);
      check(!H.inside()&&D.threshold(d).solid,'no exit');
      out.push([id,visit,g.inv(item)-n]);
    }
  }
  return out;
}"""

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--mute-audio','--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
        page.route('https://fonts.**',lambda r:r.abort())
        page.goto(f'http://127.0.0.1:{server.server_port}/?sw=0&post=0&mw=0')
        page.wait_for_selector('#eps:not(.wait) [data-start]')
        page.evaluate(BOOT)
        print(page.evaluate(CHECK),flush=True)
        assert not errors,errors
        page.close()
        browser.close()
        server.shutdown()
