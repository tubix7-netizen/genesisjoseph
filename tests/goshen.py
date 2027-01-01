"""Two live family folds from the reunion. Save, old save, gates, grooming."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page, port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route('https://fonts.**',lambda r:r.abort())
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&base=0')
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
    stock=run("""async()=>{
      const E=g.EP(),D=E._dbg,C=G.Cine;
      Object.assign(s,{q:{youngIn:1},step:'g7_goshen',time:14,done:false});
      D.stage(s,g);D.cin('cinReunion',()=>{});C.skipAll();
      s.q.goshen=1;s.done=true;s.step='j_end';s.flags.freeIntro=1;s.time=11;
      const pens=()=>g.EP().pens.filter(a=>a.bld&&a.n.startsWith('고센'));
      const local=(a,u,v)=>[a.x+u*Math.cos(a.ry)+v*Math.sin(a.ry),a.z-u*Math.sin(a.ry)+v*Math.cos(a.ry)];
      const [ewes,goats]=pens();
      const resume=async()=>{
        g.save(true);
        g.start('joseph',false);
        Object.assign(window,{w:g.W(),s:g.S()});
        await ready();
        stepFrames(5);
      };
      Object.assign(window,{pens,ewes,goats,local,resume});
      await ready();
      return pens().map(a=>[a.n,g.herd(a.id).list.length,g.ENT.animals.filter(b=>b.pen===a.id).length]);
    }""")
    assert stock==[['고센 양 우리',5,5],['고센 염소 우리',5,5]],stock
    print('Reunion',stock,flush=True)
    gates=run("""()=>{
      const out=[];
      for(const pen of pens()){
        const a=G.GATES.find(b=>b.bld===pen.bld);
        const basin=w.markers.basins.find(b=>b.id===pen.id);
        if(!a||!basin)throw Error('no gate or water');
        gotoPoint(...local(pen,0,6.22),pen.ry);
        stepFrames(9);
        if(g.ctx()?.key==='gate'||!a.col.on)throw Error('entrance '+g.ctx()?.key);
        stepFrames(49,-.8);
        if(a.col.on||a.open<1.68)throw Error('latch '+pen.n);
        stepFrames(30,-.8);
        const v=(P.x-pen.x)*Math.sin(pen.ry)+(P.z-pen.z)*Math.cos(pen.ry);
        if(v>3.86)throw Error('entry '+v);
        const h=g.herd(pen.id);h.trough=6;s.water=4;
        // A ewe may be standing between Joseph and the trough (then the nearer
        // offer is to stroke her, which is right). This check is about the
        // trough, so stand where no animal is within a step.
        const spot=local(pen,-3,-2);
        for(const q of g.ENT.animals)if(q.pen===pen.id&&Math.hypot(q.x-spot[0],q.z-spot[1])<1.1){
          [q.x,q.z]=local(pen,2.2,1.5);if(q.tx!==undefined){q.tx=q.x;q.tz=q.z;}
        }
        gotoPoint(...spot,pen.ry);
        if(g.ctx()?.key!=='basin:'+pen.id)throw Error('basin '+g.ctx()?.key);
        g.pressAction();stepFrames(61);
        if(h.trough<=6||s.water===4)throw Error('water '+pen.n);
        out.push([pen.n,h.trough,s.water]);
      }
      return out;
    }""")
    print('Crossing and filling',gates,flush=True)
    assert run("""async()=>{
      s.side||={};s.side.act||={};s.side.act.tq_tent={};
      const a=g.ENT.animals.find(n=>n.pen===goats.id&&!n.lamb);
      const x=goats.x,z=goats.z,y=w.heightAt(x,z);
      Object.assign(a,{x,y,z,face:1.57,tx:x,tz:z,wait:9,look:0,pace:0,speed:0,flee:0,turn:0,sk:null});
      gotoPoint(x,z-1.61,Math.PI);stepFrames(7);
      const q=g.EP().quests.tq_tent.loc(s);
      if(q.x!==x||q.z!==z)throw Error('outdated quest target');
      if(!g.ctx()?.key.startsWith('tqComb:'))throw Error('comb '+g.ctx()?.key);
      g.pressAction();stepFrames(29);
      if(s.flags.tq?.comb)throw Error('finished before contact');
      stepFrames(30);
      if(!P.emote?.groom||!P.emote.brush)throw Error('no contact');
      photo();
      stepFrames(62);
      return s.flags.tq?.comb===5;
    }""")
    print('One stroke sequence on a live goat',flush=True)
    check=run("""async()=>{
      const h=g.herd(ewes.id);
      h.list[0][4]=2;
      h.list.pop();
      g.herd(goats.id).list.length=0;
      await resume();
      const count=()=>[pens().length,G.GATES.filter(a=>a.bld).length,w.markers.basins.filter(a=>a.bld).length];
      const state=()=>[...count(),g.herd(ewes.id).list.length,g.herd(ewes.id).list[0][4],g.herd(goats.id).list.length,s.flags.tq.comb];
      const before=state();
      await resume();
      const after=state();
      const old=s.bld.find(q=>q.id===goats.bld);
      s.bld.splice(s.bld.indexOf(old),1);delete s.herds[goats.id];delete s.flags.folds;
      delete g.herd(ewes.id).familySettled;
      gotoPoint(28,19);await resume();
      stepFrames(92);
      const other=pens().find(a=>a.id!==ewes.id);
      return [before,after,[...count(),g.herd(ewes.id).list.length,g.herd(ewes.id).list[0][4],other&&g.herd(other.id).list.length]];
    }""")
    print('Two reloads and a legacy camp',check,flush=True)
    assert check==[[2,2,2,4,2,0,5]]*2+[[2,2,2,4,2,5]],check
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
