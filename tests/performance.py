"""Check the in-world movement that crosses chapter camera cuts.

CHROMIUM=/path/to/Chrome python3 tests/performance.py
Advance the game's clock, not wall time. Skip dialogue only outside the
measured sequences. Let the choice in Genesis 39 wait for the actual button.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial
import sys

SCENES = dict(
    cinPit=('p_approach',0,12),
    cinSold=('c1_pit',3,11),
    vineVision=('c3_dreams',0,7),
    basketVision=('c3_dreams',0,4),
    cinGrab=('c2_tempt3',0,8),
    cinAccuse=('c2_flee',0,10),
    cinPharaohDream=('f_years',6,8),
    cinReunion=('g7_goshen',0,8),
    cinIAmJoseph=('g5_reveal',10,12), # 45:4-5 and 45:12-13 are cut finer: three takes more before the embrace
)

PLAY = """([name,step,first,last,hz,start])=>{
 const g=G.Game,E=g.EP(),D=E._dbg,M=D.RT,P=g.P,S=g.S(),C=G.Cine,B=G.HBI;
 const expect=(v,k)=>{if(!v)throw Error(name+' '+C.i+' '+C.t.toFixed(2)+' '+k)};
 Object.assign(S,{q:{youngIn:1},step,time:14,done:false});
 D.stage(S,g);
 if(name==='cinGrab'){S.q.empty=1;gotoPoint(-22.74,41.911);}
 if(name==='cinAccuse'){S.q.empty=1;gotoPoint(-28,75.2);}
 if(name==='cinPit')gotoPoint(...(start||[153.7,-141.9]));
 if(name==='cinSold'){S.q.inPit=1;gotoPoint(167.737,-140.226);}
 // 창 41: the dream comes once, after the two years have been lived (S.flags.yearsFirst);
 // a save from an older version that stands in those years has seen it already.
 if(name==='cinPharaohDream')S.flags.yearsFirst=1;
 const officers=name==='vineVision'||name==='basketVision';
 if(officers){
   G.DW.ensure();
   S.flags.dream={x:P.x,z:P.z,f:P.face,h:null,t:S.time,zone:'vine'};
   S.hand=null; S.q.dreamGo=name==='vineVision'?'vine':'basket';
   const [x,z]=G.DW.zone('vine');
   g.teleport(x-4.48,z+4.48,Math.PI*.75);
 }
 let clock=performance.now();
 performance.now=()=>clock;
 let old,oldShot=-1,frames=0,arrival=false,reply=false,full=0,depth=0;
 const seen=new Set,actions=new Set,stats={peak:0,step:0,wrist:0,leg:0,arm:0,ground:1,head:0,jumps:0};
 const point=(n,k)=>Array.from(n.rig.world[B[k]].slice(12,15));
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 const statsAt={};
 let priorCup,priorBearer,touch=0,taken=0;
 Object.assign(stats,{cup:0,bearer:0,gap:0});

 const peak=(k,d)=>{
   if(d>stats[k]){stats[k]=d;statsAt[k]=[C.i,+C.t.toFixed(2)];}
 };
 const startRoot=[P.x,P.y,P.z];
 D.cin(name,()=>{});
 if(officers)expect(distance(startRoot,[P.x,P.y,P.z])<.01,'moved on entry');
 const scene=C.shots;
 for(let i=0;C.on&&scene===C.shots&&C.i<=last&&i<158*hz;i++){
    if(C.i<first&&C.t>.89)C.skip();
    if(start==='skip'&&C.i<last&&C.t>.82)C.skip();
    if(C.shots[C.i]?.ask&&C.t>1.43){
      const btn=document.querySelector('#cineAsk button');
      expect(btn,'missing choice');btn.click();reply=true;
    }
    clock+=1e3/hz;stepFrames(1);
    if(!C.on||C.shots!==scene||C.i<first||C.i>last)continue;
    frames++;
    const {x,y,z}=P,root=[x,y,z],act=P.cpose?.k||'walk',dark=+document.getElementById('cineFade').dataset.o>.84;
    const parts=['handL','handR','head','footL','footR'].map(k=>point(P,k).map((a,j)=>a-root[j]));
    const frame={root,parts,act,dark};
    // 창 39:12–20 is staged as takes from different places and moments:
    // across a hard cut the body may stand elsewhere, inside a take it may not jump.
    if((name==='cinGrab'||name==='cinAccuse')&&oldShot!==C.i&&C.shots[C.i]?.cut)old=null;
    if(old&&!old.dark&&!dark){
      const delta=distance(root,old.root)*hz;
      expect(isFinite(delta),'non-finite root');
      peak('peak',delta);
      if(delta>9)stats.jumps++;
      for(let j=0;j<5;j++){
        const d=distance(parts[j],old.parts[j])*hz;
        peak(j<2?'arm':j===2?'head':'leg',d);
        if(oldShot!==C.i||act!==old.act)peak(j<2?'wrist':'step',d);
      }
    }
    const soles=Math.min(parts[3][1],parts[4][1]);
    if(!dark&&act!=='fallen'&&soles<stats.ground){stats.ground=soles;statsAt.ground=[C.i,+C.t.toFixed(2)];}
    if(name==='vineVision'&&C.i<=5){
      const bearer=g.npc('cupbearer'),king=g.npc('pharaoh');
      const where=[bearer.x,bearer.y,bearer.z];
      if(priorBearer)peak('bearer',distance(priorBearer,where)*hz);
      priorBearer=where;
      if(C.i>=3){
        const has=n=>g.scene.skinned.some(sk=>sk.bones===n.rig.bones);
        expect(has(bearer),'hands vanished from close-up');
        const item=g.scene.dyn.find(q=>q.emis?.[0]===.16&&q.emis[1]===.11&&q.emis[2]===.03);
        expect(item,'missing cup');
        const c=Array.from(item.m.slice(12,15));
        if(priorCup)peak('cup',distance(priorCup,c)*hz);
        priorCup=c;
        const from=point(bearer,'handL');
        const to=point(king,'handL');
        const under=point(king,'handR');
        const a=distance(c,from),b=distance(c,to);
        peak('gap',Math.min(a,b));
        if(C.i===5){
          expect(has(king),'receiver disappeared');
          if(a<.184 && b<.184)touch++;
          if(a>.43 && b<.186 && distance(c,under)<.201)taken++;
        }
      }
    }
    if(officers && act==='dreamPetition'){
      const [px,pz]=G.DW.zone('vine');
      const [dx,dz]=name==='vineVision'?[-.9,2.6]:[-1.9,3.3];
      expect(Math.hypot(x-px-dx,z-pz-dz)<.01,'prayer in motion');
      expect(Math.max(parts[0][1],parts[1][1])<1.42,'wrist above chest');
      arrival=true;full++;
    }
    actions.add(act);seen.add(C.i);
    if(name==='cinPit'&&C.i===6&&C.t>.18){
      for(const id of ['simeon','levi']){
        const a=g.npc(id);
        expect(a.vis&&a.atWork&&Math.abs(Math.hypot(a.x-P.x,a.z-P.z)-.558)<.043, id+' drift');
      }
      arrival=true;
    }
    if(name==='cinSold'&&act==='ropeRise'){
      expect(M.haul,'no line');
      if(C.t<.27)depth=P.y;
      if(C.t>5&&P.y-depth>4.15)arrival=true;
    }
    if(name==='cinGrab'&&C.i===8&&C.t>2){
      expect(Math.abs(x+28)<.35&&z>62,'did not run out to the gate '+[x,z,S.step,C.T]);arrival=true;
    }
    if(name==='cinAccuse'&&C.i===9&&C.t>4.5){
      expect(['pg1','pg2'].every(id=>{const n=g.npc(id);return n&&Math.abs(Math.hypot(n.x-x,n.z-z)-.558)<.05;}),'missed the guards');arrival=true;
    }
    if(name==='cinPharaohDream'&&C.i===7&&g.npc('messenger')?.vis)arrival=true;
    if((name==='cinIAmJoseph'&&C.i===12||name==='cinReunion'&&C.i===3)&&C.t>1){
      const b=g.npc(name==='cinIAmJoseph'?'benjamin2':'jacob');
      expect(b.vis&&b.act==='receiveSon'&&act==='receiveFather','hold lost');
      expect(Math.abs(Math.hypot(x-b.x,z-b.z)-.35)<.041,'shoulder separation');
      expect(parts[0][1]>1.262&&parts[0][1]<1.546&&parts[1][1]<1.28,'arms crossing');
      full++;arrival=true;
    }
    old=frame;oldShot=C.i;
 }
 if(C.on)C.skipAll();
 for(const id of ['levi','simeon','midian','wife','jacob','benjamin2','cupbearer','pharaoh']){
   const n=g.npc(id);expect(!n.cineSpeed&&!n.atWork,id+' still acting');
 }
 expect(!M.haul&&!M.meeting&&!M.pull,'lingering prop or partner');
 return {frames,touch,taken,seen:[...seen],acts:[...actions],arrival,reply,full,
    ...Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,+v.toFixed(4)])),statsAt};
}"""

def check(page,port,name,hz,start=None):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route("https://fonts.**",lambda r:r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&post=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    page.evaluate(BOOT.replace('1000/30','1000/'+str(hz)))
    data=page.evaluate(PLAY,[name,*SCENES[name],hz,start])
    print(name,hz,data,flush=True)
    assert not errors,errors[:4]
    assert data['jumps']==0
    # Metres / second at the actual displayed joints. They may be
    # moving at a cut, but cannot instantly reset to a rest position.
    assert data['wrist']<4.8 and data['step']<7.8
    assert data['arm']<6.65 and data['leg']<10.25 and data['ground']>-.032
    assert data['arrival']
    assert set(range(SCENES[name][1],SCENES[name][2]+1))<=set(data['seen'])
    if name in ('vineVision','basketVision'):
        assert data['full']>5*hz and data['peak']<1.91

    if name=='vineVision':
        assert data['cup']<2.5 and data['bearer']<2.1 and data['gap']<.166
        if not start:
            assert data['touch']>hz and data['taken']>2*hz
    if name=='cinGrab':
        assert data['reply'] and 'atDesk' in data['acts']
    if name in ('cinReunion','cinIAmJoseph'):
        assert data['full']>6*hz

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader"])
        # Keep a blank tab alive while disposing the last isolated scene.
        # Desktop Chrome can otherwise exit before Playwright's close request.
        anchor=browser.new_page(service_workers='block')
        failed=[]
        for name in sys.argv[1:] or SCENES:
            for start in ([None,'skip'] if name in ('vineVision','basketVision') else [None]):
                page=browser.new_page(viewport={'width':414,'height':864},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
                try:
                    check(page,server.server_port,name,int(os.getenv('FPS','30')),start)
                except Exception as exc:
                    print(name,repr(exc),flush=True)
                    failed.append(name)
                finally:
                    page.close()
        browser.close()
        server.shutdown()
        assert not failed,failed
    print('Chapter movement and cleanup passed.')
