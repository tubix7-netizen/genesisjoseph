
"""An empty rack, cut hay, a loaded rack, a full jar and distinct dawn debits."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

RANCH="""()=>{
 const g=G.Game,P=g.P,W=g.W(),s=g.S();
 const check=(ok,...msg)=>{if(!ok)throw Error(JSON.stringify(msg))};
 const id='hebFlock',h=g.herd(id),b=g.herd('pcattle');
 s.step='p_provision';s.done=false;s.time=9;s.flags.firstDone=true;g.SET.prDone=true;
 const rack=W.markers.racks.find(a=>a.id===id),basin=W.markers.basins.find(a=>a.id===id);
 s.water=4;h.hay=0;h.trough=0;h.rackDay=-1;delete s.inv.hay;
 gotoPoint(189,173.44);G.Base.rec(G.Base.cur()).seen=true;
 stepFrames(54);
 const ctx=()=>[g.ctx()?.key,g.ctx()?.label,P.x,P.z,P.act,G.UI.busy()];
 check(rack.level<.04&&basin.level<.04&&g.ctx()?.key==='rack:'+id,'empty',ctx(),rack.level);
 g.pressAction();stepFrames(127);
 const first=g.inv('hay');
 check(h.rackDay===s.day&&first===4&&h.hay===0,'bundle',first,ctx());
 check(g.ctx()?.key==='rack:'+id,'select',ctx());
 g.pressAction();stepFrames(9);
 check(h.hay===0&&g.inv('hay')===first,'early debit');
 stepFrames(117);
 check(h.hay===first&&g.inv('hay')===0&&rack.level>first-.1,'feed',ctx(),h.hay,rack.level);
 check(g.ctx()?.anim!=='pick','duplicate harvest');
 gotoPoint(195.5,173.18);stepFrames(7);
 check(g.ctx()?.key==='basin:'+id,'select jar',ctx());
 g.pressAction();stepFrames(72);
 check(s.water===0&&h.trough===4,'water',ctx(),s.water,h.trough);
 gotoPoint(192,167.7);
 const visits={},bites={},poses=[],err=[];
 for(let i=0;i<1450;i++){
   stepFrames(1);
   for(const n of g.ENT.animals)if(n.pen===id){
     if(n.visit)visits[n.visit.kind]=(visits[n.visit.kind]||0)+1;
     if(n.sip?.w>.8){
       const k=n.sip.kind;
       if(!bites[k]){
         const def=n.rig.def,S=def[11],m=def.meta.n,w=n.rig.world[11],x=m[0]-S[2],y=m[1]-S[3],z=m[2]-S[4];
         const mouth=[0,1,2].map(i=>w[i]*x+w[4+i]*y+w[8+i]*z+w[12+i]);
         const a=k==='water'?basin:rack;
         const yy=k==='water'?.326+.123*a.level/12:.729+.096*Math.min(1,a.level/12);
         poses.push([k,n.sp,...mouth.map(q=>+(q.toFixed(3))),+(a.y+yy).toFixed(3),+(mouth[2]-a.z).toFixed(3)]);
         if(!mouth.every(Number.isFinite)||Math.abs(mouth[1]-(a.y+yy))>.23||Math.abs(mouth[2]-a.z)>.48)err.push(k);
       }
       bites[k]=(bites[k]||0)+1;
     }
   }
 }
 check(bites.hay>40&&bites.water>40&&!err.length,'muzzles',visits,bites,poses,err);
 check(h.trough===4&&h.hay===4,'double-debit');
 const prev=b.hay;
 g.save(true);
 const data=g.readSlot('joseph',1).herds[id];
 check(data.trough===4&&data.hay===4&&data.rackDay===s.day,'save');
 g.newDay();
 check(h.trough===3&&h.hay===2&&b.hay===prev-1&&h.happyToday,'dawn',h.trough,h.hay,b.hay);
 const water=h.trough;h.hay=0;const joy=h.joy;g.newDay();
 check(!h.happyToday&&h.joy<joy&&h.trough<water,'needs feed');
 h.trough=0;h.hay=8;g.newDay();
 check(!h.happyToday&&h.hay<8,'needs water');
 g.give('hay',27,true);h.hay=17;const have=g.inv('hay');g.penAction(id,'hay');g.penAction(id,'hay');
 check(h.hay===20&&have-g.inv('hay')===3,'overflow');
 return [visits,bites,poses,'daily deliveries, save and pen isolation'];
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
        print(p.evaluate(RANCH),flush=True)
        assert not errors,errors
        browser.close()
        server.shutdown()
