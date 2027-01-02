"""Mount and dismount from both sides, check hands, seat and obstacles.
The attack button must do what is written on it: with empty hands it gets Joseph
down from the wagon and every mount, and he does not take up his staff instead."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page, port):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type=="error" and "Failed to load" not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route("https://fonts.**", lambda r:r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&post=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    run=page.evaluate
    run(BOOT.replace("1000/30","1000/(window.fps||60)"))
    run("""()=>{
      const g=G.Game,P=g.P,S=g.S(),W=g.W(),R=G.Ride,x=139,z=93,B=G.HBI;
      S.flags.dlcCanaan=1;G.UI.help=()=>{};
      const measure=(mount,up)=>{
        let prev=null,at=0,steps=0,seat=0,hip=0,hand=0,head=0,foot=0,fall=0,clear=0;
        const pos=i=>P.rig.world[B[i]].slice(12,15);
        for(let i=0;i<fps*5;i++){
          stepFrames(1);
          const pose=['pelvis','head','handL','handR','footL','footR'].map(pos);
          if(!mount.rig.bones.every(Number.isFinite))throw Error('invalid animal pose');
          if(!P.board)steps++;
          const k=P.board;
          if(k?.w||!k){
            if(prev){
              const d=pose.map((v,j)=>Math.hypot(...v.map((a,u)=>a-prev[j][u]))*fps);
              hip=Math.max(hip,d[0]);head=Math.max(head,d[1]);
              hand=Math.max(hand,d[2],d[3]);foot=Math.max(foot,d[4],d[5]);
            }
            if((k?.pose||0)>.954||P.ride){
              const ride=R.spec(mount.m);
              seat=Math.max(seat,Math.abs(pose[0][1]-mount.y-(mount.rise||0)-ride.seatY-.09));
            }
            prev=pose;fall=Math.min(fall,mount.rise||0);
            clear=Math.max(clear,pose[2][1]-pose[1][1],pose[3][1]-pose[1][1]);
          }
          if(steps>fps*.41)break;
        }
        if(!steps||!!P.ride!==up)throw Error("board failed");
        if(mount.col.on===up)throw Error("collider left in wrong state");
        return {hip,head,hand,foot,fall,seat,clear};
      };
      Object.assign(window,{P,S,W,R,x,z,B,measure});
    }""")
    for fps in [30,60]:
        for sp in ["horse","donkey","camel"]:
            for side in [-1,1]:
                run("""([sp,side,rate])=>{
                    window.fps=rate; S.time=14.8;
                    gotoPoint(x+side*1.25,z);window.a=R.add(sp,'여행',x,z);
                    a.face=a.m.face=0;stepFrames(7);
                }""", [sp,side,fps])
                page.wait_for_function("!G.Beast.busy()")
                up=run("R.mount(a);measure(a,true)")
                # Narrow street. Wall on the ordinary dismount side.
                down=run("""()=>{
                  const wall=W.addCol({x:x+.688,z,w:.243,d:4,h:2.8});
                  R.dismount();const side=P.board?.side;
                  const out=measure(a,false);
                  out.side=side;out.x=P.x-x;wall.on=false;
                  R.remove(a.m.id);stepFrames(4);return out;
                }""")
                print(sp,side,fps,*[{k:round(v,3) for k,v in r.items()} for r in [up,down]],flush=True)
                assert down["side"]==-1 and down["x"]<-.76
                for stats in [up,down]:
                    assert stats["seat"]<.14 and stats["hip"]<4.4 and stats["head"]<5.7
                    assert stats["hand"]<8.4 and stats["foot"]<12
                    if sp=="camel":
                        assert stats["fall"]<-.8
    for x,z in [(56,-26),(10,118)]:
        run("p=>gotoPoint(...p)", [x+2,z])
        page.wait_for_function("!G.Beast.busy()")
        result=run("""()=>{
          stepFrames(60);
          return G.Game.scene.skinned.filter(o=>o.observed).map(o=>{
            const a=o.observed;return [a.sp,a.rig.am.key,G.TrailBook.behavior(a),a.rig.bones.every(Number.isFinite)];
          });
        }""")
        assert len(result)==2 and all(q[0:2]==["camel","L"] and q[3] for q in result)
    # A real press on the button, with empty hands and the staff in his bag.
    run("""()=>{
      const b=document.getElementById('btnAtk'),label=document.getElementById('btnAtkL');
      window.fps=30;S.time=12;S.q.chariotOk=1;S.q.needCart=0;S.hand=null;S.tools.staff=1;
      window.pressB=()=>{const said=label.textContent,at={bubbles:true,cancelable:true,pointerId:7,button:0,isPrimary:true};
        b.dispatchEvent(new PointerEvent('pointerdown',at));dispatchEvent(new PointerEvent('pointerup',at));
        return said;};
    }""")
    for mount in ["wagon","horse","donkey","camel"]:
        run("""mount=>{
          S.hand=null;S.q.chariotOk=mount==='wagon'?1:0;gotoPoint(x,z-3); // (who goes by wagon does not ride)
          if(mount==='wagon'){S.q.cartAt={x,z,f:0};stepFrames(3);G.Cart.mount();}
          else{window.a=R.add(mount,'여행',x+1.3,z-3);a.face=a.m.face=0;stepFrames(4);}
        }""",mount)
        if mount!="wagon":
            page.wait_for_function("!G.Beast.busy()")
            run("R.mount(a)")
        run("stepFrames(150)")
        assert run("!!(S.q.riding||P.ride)&&!P.board"),("not up",mount)
        said=run("pressB()")
        held=run("S.hand")
        run("stepFrames(150)")
        down=run("!S.q.riding&&!P.ride&&!P.board")
        print("button",mount,said,held,down,flush=True)
        assert said=="내리기" and held is None and down,(mount,said,held,down)
        run("()=>{if(S.q.cartAt)S.q.cartAt=null;if(window.a&&R.list.includes(a))R.remove(a.m.id);stepFrames(4);}")
    run("gotoPoint(189,176);stepFrames(16)")
    assert run("""()=>{
       S.time=20.39;stepFrames(1);
       const q=G.Game.ENT.animals.filter(a=>a.near);
       return q.some(a=>a.lie)&&q.some(a=>!a.lie);
    }""")
    assert not errs, errs[:5]


if __name__=="__main__":
    h=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1",0),h) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader"])
        page=browser.new_page(viewport={"width":760,"height":506},locale="ko-KR",service_workers="block")
        page.set_default_timeout(30000)
        check(page,server.server_port)
        browser.close()
        server.shutdown()
    print("Mounts, dismount wall, resting camels and pen bedtime passed.")
