"""Test NPC momentum, gaze, saved waypoints, job clocks and reverse angles."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      window.hz=30;""")
    p.route("https://fonts.**",lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT.replace("1000/30","1000/hz"))
    run("""()=>{
      const g=G.Game,P=g.P,U=G.UI,S=g.S(),C=g.CAM;
      let t=performance.now();
      performance.now=()=>t;
      S.flags.dlcCanaan=1;
      const step=(n=1)=>{for(let j=0;j<n;j++){t+=1e3/hz;stepFrames(1);}};
      const next=()=>{t+=390;U.advance();if(U.inDialog()){t+=380;U.advance();}};
      const spawn=(args={})=>{
        if(g.npc('visitor'))g.removeNPC('visitor');
        g.dlgNpc=null;
        gotoPoint(140,92);step(15);
        return window.n=g.spawnNPC({id:'visitor',name:'방문객',look:{top:0x725841},
          x:139,z:90.65,face:Math.PI/2,chat:['안녕하세요.'],noBond:true,...args});
      };
      const pos=()=>[n.x,n.z],dist=(v,r=pos())=>Math.hypot(r[0]-v[0],r[1]-v[1]);
      const cam=()=>[C.x,C.y,C.z,C.lx,C.ly,C.lz].map(x=>+x.toFixed(3));
      const eye=m=>{const w=m.rig.world[G.HBI.head];return G.Cine.ndc(C,[w[12],w[13]+.081,w[14]])};
      const face=()=>Math.abs(G.angDiff(n.face,Math.atan2(P.x-n.x,P.z-n.z)));
      const axis=()=>Math.sign((P.z-n.z)*(C.x-n.x)-(P.x-n.x)*(C.z-n.z));
      Object.assign(window,{g,P,U,S,step,next,spawn,pos,dist,face,cam,eye,axis});
    }""")
    for rate in [24,60,120]:
        result=run("""rate=>{
          hz=rate;spawn();
          let times=0,limit=0,drift=0,anchor,head;
          g.npcWalk(n.id,144.2,n.z,()=>times++,1.48,[[141.2,n.z],[142.37,n.z]]);
          step(Math.ceil(.61*rate));
          const walk=n.walk,path=JSON.stringify(walk.path),start=pos();
          g.talkTo(n.id);
          if(!U.inDialog())throw Error('dialog not open');
          let headBeat=0,hop=0;
          for(let i=0;i<rate*4;i++){
            const f0=n.face;step();
            headBeat=Math.max(headBeat,n.st.replyBeat||0);
            hop=Math.max(hop,n.hopY||0);
            if(!n.rig.bones.every(Number.isFinite))throw Error('visitor pose');
            if(i>rate*.34){
              anchor=anchor||pos();drift=Math.max(drift,dist(anchor));
            }
            limit=Math.max(limit,Math.abs(G.angDiff(f0,n.face))*rate);
          }
          const paused=walk===n.walk&&path===JSON.stringify(n.walk.path)&&!times;
          const off=face(),moved=dist(start),e=eye(n),nom=n.st.speed;
          next();step(Math.ceil(rate*.15));
          const wait=dist(anchor);
          for(let i=0;i<rate*6&&times===0;i++)step();
          return {moved,drift,wait,off,limit,paused,e,nom,times,headBeat,hop,here:pos(),free:!n.exchange&&!n.talking&&!U.inDialog()};
        }""",rate)
        print('walker',rate,result,flush=True)
        assert result['moved']<.16 and result['drift']<.002 and result['wait']<.002
        assert result['paused'] and result['free'] and result['times']==1
        assert result['off']<.18 and result['limit']<6 and result['nom']<.05
        assert result['here'][0]>143.82
        assert result['headBeat']>.046 and result['hop']==0
    stroll=run("""()=>{
      hz=30;spawn();
      n.wander={tx:143,tz:n.z,cx:141,cz:n.z,r:3,wait:0,stuck:0};
      n.aspd=1.21;
      g.talkTo(n.id);step(16);
      const rest=pos();
      step(22);next();step(4);
      g.talkTo(n.id);step(32);
      const target=n.wander.tx,drift=dist(rest);
      next();step(120);
      return {target,drift,walked:dist(rest),ok:!n.exchange&&!n.talking};
    }""")
    print('stroll',stroll,flush=True)
    assert stroll['target']==143 and stroll['drift']<.008
    assert stroll['walked']>2.2 and stroll['ok']
    work=run("""()=>{
      hz=30;
      spawn({act:'gather',face:-.41});
      n.d.folk={role:'potter'};step(24);
      const work=n._cr,phase=work.ph,job=n.st.act,home=n.face,start=pos();
      n.talking=true;g.dlgNpc=n;
      U.say([{n:n.name,t:'안녕하세요.'}]);
      step(84);
      const still=work===n._cr&&n.st.act===job&&work.ph===phase;
      const eyes=eye(n),rest=work.r,drop=dist(start);
      next();step(56);
      return {job,still,eyes,rest,drop,work:work===n._cr,phase:work.ph-phase,face:Math.abs(G.angDiff(n.face,home))};
    }""")
    print('potter',work,flush=True)
    assert work['job'].startswith('cr_') and work['still'] and work['rest']>.93
    assert work['work'] and work['phase']>.01 and work['drop']<.003 and work['face']<.15
    for child in [False,True]:
        for width,height in [(420,751),(912,366)]:
            p.set_viewport_size({'width':width,'height':height})
            pair=run("""young=>{
              hz=30;
              spawn({x:140,z:90.47,face:0,look:{kid:young},scale:young?.81:1});
              step(32);n.talking=true;g.dlgNpc=n;
              U.say([{n:n.name,t:'첫 번째.'},{n:'요셉',t:'두 번째.'},{n:n.name,t:'마지막.'}]);
              const angles=[],eyes=[],coords=[];
              for(const m of [n,P,n]){
                step(35);angles.push(axis());eyes.push(eye(m));coords.push(cam());next();
              }
              step(80);
              return {angles,eyes,coords,end:!n.exchange&&!n.talking&&!U.inDialog()};
            }""",child)
            print('pair',child,width,pair,flush=True)
            assert pair['end'] and len(set(pair['angles']))==1
            assert all(q and abs(q[0])<.69 and -.20<q[1]<.64 for q in pair['eyes']),pair
    assert not errors,errors[:4]
    print('conversation pause, work and route resume ok',flush=True)


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        browser.new_page()
        p=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(30000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
