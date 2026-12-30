
"""One load on the shelf, in the hands or at its destination, including a conversation."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

WORK="""()=>{
 const g=G.Game,P=g.P,s=g.S(),U=G.UI,jobs=G.Chores.jobs;
 s.step='p_provision';s.done=false;s.time=9.3;s.flags.firstDone=true;g.SET.prDone=true;
 gotoPoint(185,170);G.Base.rec(G.Base.cur()).seen=true;
 let time=performance.now();performance.now=()=>time;
 const check=(v,...a)=>{if(!v)throw Error(JSON.stringify(a))};
 const step=()=>{time+=34;stepFrames(1)};
 const prev=new Map(),hands=new Set(),arrived=new Set();
 let max=0,talk=0;
 for(let i=0;i<2120;i++){
   step();
   for(const j of jobs.values()){
     const n=j.n;
     check(n.rig.bones.every(Number.isFinite),'pose',n.id);
     for(const o of j.items||[]){
       if(o.at==='hands'){
         hands.add(o);
         check(o===j.item&&n._chore===j&&!arrived.has(o),'duplicate',n.id,j.phase);
       }
       if(o.at==='destination')arrived.add(o);
       if(!o.pos)continue;
       const old=prev.get(o);
       if(old)max=Math.max(max,Math.hypot(...old.map((v,i)=>o.pos[i]-v)));
       prev.set(o,o.pos);
     }
     if(!talk&&j.type==='basket'&&j.owner==='hands'&&j.phase==='walk'&&j.elapsed>1.1){
       gotoPoint(n.x,n.z-1.27);g.talkTo(n.id);
       const {x,z}=n,c=j.elapsed,o=j.item;
       for(let k=0;k<10;k++)step();
       const stop={x:n.x,z:n.z};
       for(let k=0;k<21;k++)step();
       check(n.exchange&&Math.hypot(n.x-x,n.z-z)<.14&&Math.hypot(n.x-stop.x,n.z-stop.z)<.001&&j.elapsed===c&&o.at==='hands','chat',j.elapsed,c,n.id,!!n.exchange,n.talking,o.at,n.x-x,n.z-z,U.inDialog());
       for(let k=0;k<32&&U.inDialog();k++){time+=475;U.advance();step();document.querySelector('#dChoices:not([hidden]) button:last-child')?.click();}
       check(!U.inDialog(),'chat still open');talk++;for(let k=0;k<27;k++)step();
       gotoPoint(185,170);prev.clear();
     }
   }
   if(['bcNaara','bcYoa','bcHelmon'].every(k=>jobs.get(k)?.completed))break;
 }
 const completed=Array.from(jobs.values()).map(j=>[j.n.id,j.count,j.phase]);
 const a=jobs.get('bcNaara'),b=jobs.get('bcYoa'),c=jobs.get('bcHelmon');
 check(talk===1&&a?.count===3&&a?.items[0].at==='source'&&b?.count===3&&c?.count===5,'unfinished',completed,[U.inDialog(),Object.keys(U._bf).filter(k=>U._bf[k]),b?.n.talking,!!b?.n.exchange,b?.n.x,b?.n.z,b?.elapsed,b?.n.walk?.stuck,b?.n.walk?.x,b?.n.walk?.z,b?.n.emote?.k,b?.n._chat,!!g.cineOn,Array.from(document.querySelectorAll('#dChoices button')).map(b=>b.textContent)]);
 check(c.cells.every(p=>p.sow===1&&p.depth===1)&&b.items.every(o=>hands.has(o)&&arrived.has(o))&&hands.has(a.item),'transfer');
 check(max<.23,'prop jumped',max);
 s.time=19;stepFrames(4);
 check(!jobs.size&&!b.n._chore&&!a.n._chore,'night');
 return [completed,talk,max];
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
        print(p.evaluate(WORK),flush=True)
        assert not errors,errors
        browser.close()
        server.shutdown()
