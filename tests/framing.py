"""Project eyes into each phone frame. Measure camera motion within takes.

CHROMIUM=/path/to/Chrome python3 tests/framing.py [cinMarket ...]
Run at a fixed clock without wall-time sleeps or overwriting an actual save.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial
import sys

STEPS = dict(cinReveal='c1_caravan',cinPlot='p_dothan',cinMarket='c1_market',cinGrab='c2_tempt3',
    cinTrust='c2_serve',cinParade4='c4_robe',plentyMontage='c5_patrol',cinCup8='g4_cup',
    cinPlea='g4_cup',cine8Phar2='g8_pharaoh',cinPharaohDream='f_years',
    coatScene='p_dream',fatherHears='p_dream')
RESET = """()=>{
  const g=G.Game,C=G.Cine;
  G.Opening.on=false;C.cardHold=false;g.EP().chapterCards={};
  G.Opening.play=def=>{G.Opening.on=false;C.cardHold=false;def.after?.(g.S(),g)};
  C.done=null;C.on=false;g.cineOn=C.hold=false;g.cineCam=null;
  if(G.DW.stage)G.DW.wake();
  G.UI.closePanel();G.Veil.drop();G.Seam?.cam(0,g.CAM);
  g.start('joseph',false);stepFrames(5);
}"""
RUN = """([name,step,hz])=>{
  const g=G.Game,D=g.EP()._dbg,P=g.P,S=g.S(),C=G.Cine,A=G.Dop,B=G.HBI;
  const check=(ok,why)=>{if(!ok) throw Error(name+' shot '+C.i+' sec '+C.t.toFixed(3)+' '+why)};
  Object.assign(S,{q:{youngIn:1},step,time:14,done:false});
  D.stage(S,g);
  G.UI.fade=(a,b)=>{a?.();b?.()};
  const positions={cinPlot:[153.7,-141.9],cinReveal:[27,82],cinGrab:[-22.74,41.911],
    cinTrust:[-28,41.6],cinParade4:[-29,-135],cinCup8:[34,-30],
    cinPlea:[10,-132.8],cinPharaohDream:[-55,77]};
  if(name==='cinGrab') S.q.empty=1;
  if(name==='cine8Phar2') S.q.c8={five:1,phar1:1,walk:1};
  if(/^g[48]_/.test(step)) D.stage8(S,true);
  if(positions[name])gotoPoint(...positions[name]);
  if(name==='cinPlea'){
    P.face=.121;
    const ids=['reuben','simeon','levi','judah','dan','naphtali','gad','asher','issachar','zebulun','benjamin2'];
    ids.forEach((id,i)=>{g.npcTo(id,5+i%6*2,-129+Math.floor(i/6)*1.6,Math.PI,false);g.npcShow(id,true)});
  }
  const pos=c=>[c.x,c.y,c.z], len=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const dir=c=>{const v=[c.lx-c.x,c.ly-c.y,c.lz-c.z],l=Math.hypot(...v);return v.map(v=>v/l)};
  const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.reduce((s,v,i)=>s+v*b[i],0))));
  let last,frames=0,velocity=0,turn=0,checks=0,wrist=0,team=0,well=50;
  const visible=new Set,checksAt=new Set;
  const watch={
    cinMarket:{3:['potiphar'],4:['potiphar']},cinGrab:{7:['hero']},
    cinCup8:{6:['steward2','benjamin2']},cinPlea:{1:['hero']},
    cinParade4:{1:['hero'],2:['hero'],3:['hero'],4:['hero']},
    cinTrust:{0:['potiphar','hero']},cine8Phar2:{2:['jacob']}
  }[name]||{};
  const now=performance.now.bind(performance);
  let clock=now();performance.now=()=>clock;
  if(step==='p_dream')D.dream[name](S,g);else D.cin(name,()=>{});
  const scene=C.shots;
  for(let i=0;C.on&&scene===C.shots&&i<158*hz;i++){
    if(C.shots[C.i]?.ask&&C.t>1.43)document.querySelector('#cineAsk button')?.click();
    clock+=1e3/hz;stepFrames(1);
    if(!C.on||C.shots!==scene)break;
    const o=C.i,c=g.CAM,sh=scene[o];
    if(sh.black||+cineFade.style.opacity>.75){last=null;continue}
    const eye=pos(c),ray=dir(c);
    check([...eye,...ray,c.fov].every(Number.isFinite),'invalid frame');
    const hands=['handL','handR'].map(key=>Array.from(P.rig.world[B[key]].slice(12,15)));
    if(last){
      if(last.o===o){
        velocity=Math.max(velocity,len(eye,last.eye)*hz);
        turn=Math.max(turn,angle(ray,last.ray)*hz);
      }
      if(name==='cinParade4'&&o<=4)for(let h=0;h<2;h++)
        wrist=Math.max(wrist,len(hands[h],last.hands[h])*hz);
    }
    last={o,eye,ray,hands};frames++;visible.add(o);
    if(name==='cinParade4'&&o>=1&&o<=4){
      const horses=sceneArgs[0].skinned.filter(k=>k.mesh?.species==='horse'&&!k.mesh.wait&&
        Math.hypot(k.bones[12]-P.x,k.bones[14]-P.z)<5);
      check(horses.length>=2,'missing team');
      for(const h of horses)well=Math.min(well,Math.hypot(h.bones[12]+21,h.bones[14]+90));
      well=Math.min(well,Math.hypot(P.x+21,P.z+90));
      team++;
    }
    if(watch[o]&&C.t>.24){
      for(const id of watch[o]){
        const target=A.head(id),uv=target&&C.ndc(c,target);
        check(uv&&Math.abs(uv[0])<.994&&Math.abs(uv[1])<.979,id+' off screen '+uv);
        checks++;
      }
      checksAt.add(o);
    }
  }
  performance.now=now;
  check(frames>=hz&&visible.size>=1,'empty take');
  check(Object.keys(watch).every(i=>checksAt.has(+i)),'missed required shot');
  check(velocity<9.08&&turn<1.81,'camera jump '+velocity+' '+turn);
  if(name==='cinParade4'){
    check(team>hz*22&&well>2.23,'too close to well '+well);
    check(wrist<7,'hands jumped '+wrist);
  }
  return {takes:visible.size,frames,checks,velocity:+velocity.toFixed(3),turn:+turn.toFixed(3),
    ...team?{team,wrist:+wrist.toFixed(3),well:+well.toFixed(3)}:{}};
}"""

def run(browser,port,w,h,names,hz):
    errors=[]
    page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,
                          service_workers='block',locale='ko-KR')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route("https://fonts.**",lambda r:r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&mw=0&q=mid")
    page.wait_for_selector("#eps:not(.wait) [data-start]",timeout=90000)
    page.evaluate(BOOT.replace('1000/30','1000/'+str(hz)))
    for name in names:
        page.evaluate(RESET)
        if name=='cinParade4':
            page.evaluate("()=>{G.Game.setOutfit('josephVizier');G.Game.animalMesh('horse','plain',{royal:1})}")
            page.wait_for_function("()=>!G.Game.animalMesh('horse','plain',{royal:1}).wait",polling=50)
        data=page.evaluate(RUN,[name,STEPS[name],hz])
        print(w,h,name,data,flush=True)
        assert not errors,errors[:5]
    page.close()

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as http,sync_playwright() as pw:
        Thread(target=http.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        anchor=browser.new_page()
        try:
            for w,h in [(420,751),(912,366)]:
                run(browser,http.server_port,w,h,sys.argv[1:] or STEPS,int(os.getenv('HZ','24')))
        finally:
            browser.close()
            http.shutdown()
