"""Playwright tests for doors, long presses, and the four village stories.
Run with the same CHROMIUM setting as journey.py. No production save is used.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

BOOT = """()=>{
  G.Main.shouldRun=()=>false; G.Title.solo=0;
  const g=G.Game, ep=g.EP(), P=g.P, H=G.Homes, w=g.W(), Q=g.INPUT, U=G.UI;
  ep.start.step='p_wake'; g.start('joseph',false);
  const s=g.S(); s.time=11; s.step='j_end';s.done=true;s.flags.freeIntro=1;
  const render=G.R.render; G.R.render=(...args)=>{window.sceneArgs=args};
  window.photo=()=>{render.call(G.R,...sceneArgs);return view.toDataURL();};
  let stamp=performance.now();
  window.stepFrames=(n,k=0)=>{
    Q.my=k;
    while(n--)g.frame(stamp+=1000/30);
    Q.my=0;
    if (!P.rig.bones.every(Number.isFinite)) throw Error('invalid pose');
    return [P.x,P.z,g.ctx()?.key,H.inside(),H.doors.outside(),U.busy(),!!g.cineOn];
  };
  window.gotoPoint=(x,z,a=0)=>{
    g.teleport(x,z,Math.PI+a);g.CAM.yaw=a;g.CAM.pitch=0.06;g.snapCam();
    return stepFrames(4);
  };
  window.atHouse=(id,i=0)=>{
    const v=H.allV().find(v=>v.id===id), d=H.door(v,i);
    return gotoPoint(d.fx,d.fz,d.a);
  };
  return atHouse('jhouse');
}"""


def check(page, port):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    page.route("https://fonts.**", lambda r: r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&post=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    run = page.evaluate
    assert run("""async()=>{
      const mark=document.querySelector('.t-ink'),title=document.querySelector('#title');
      await mark.decode();
      const glyphs=title.querySelectorAll('.t-script > *');
      return mark.naturalWidth===2021 && glyphs.length===4 &&
        title.querySelector('h1').getAttribute('aria-label')==='약속의 길' &&
        !title.querySelector('.t-seal') && !title.querySelector('#tNote').textContent.trim() &&
        !title.textContent.includes('세로로 들고') &&
        [...glyphs].every(n=>getComputedStyle(n).clipPath!=='none');
    }""")
    start = run(BOOT)
    print("threshold", start, flush=True)
    assert start[2] != 'house' and not any(start[3:])
    assert not run("stepFrames(48)")[4]
    assert run("stepFrames(20,-.70)")[4]
    step = run("stepFrames(38,-0.65)")
    print("in room", step, flush=True)
    assert step[1] < -140 and step[3] and not any(step[4:])
    assert run("G.Game.S().flags.inHouse.inPlace")
    assert run("""()=>{const s=G.Game.S(); G.Game.save(true);const q=JSON.parse(localStorage.getItem('genesisSave_joseph'));
        return q.flags.inHouse.inPlace && Math.abs(q.player.z-G.Game.P.z)<.01;}""")
    def reload_room(guest=False):
        result = run("""guest=>{
          const g=G.Game,p=g.P,H=G.Homes,old=g.S().flags.inHouse;
          const x=p.x,z=p.z;
          g.save(true);g.start('joseph',false);stepFrames(6);
          const h=g.S().flags.inHouse;
          return [H.inside(),!!h?.inPlace,h?.v===old.v,h?.i===old.i,
            Math.hypot(p.x-x,p.z-z)<.17,!guest||!!g.npc('hHost')];
        }""",guest)
        print("resume guest" if guest else "resume own",result,flush=True)
        assert all(result),result
    reload_room()
    assert run("""()=>{const h=G.Game.S().flags.inHouse;
      return [[-2.5,1.9,'hBed'],[2.4,2,'hChest'],[2.9,-2,'hJar']].every(([x,z,k])=>{
        const [a,b]=G.Homes.point(h,x,z);
        return G.Game.CTX.some(f=>f(G.Game.S(),G.Game)?.some(c=>c.key===k && Math.hypot(c.x-a,c.z-b)<.1)) || gotoPoint(a,b)[2]===k;
      })}""")
    run("gotoPoint(10,-141.2)")
    outside = run("stepFrames(55,0.75)")
    print("on street", outside, flush=True)
    assert outside[1] > -140 and not any(outside[3:])
    # Private homes require a fresh answer on every visit, even if called
    # from the entry API. No answer at night. Cancel when the visitor leaves.
    assert run("""()=>{
      const g=G.Game,H=G.Homes,D=H.doors,v=H.allV().find(v=>v.id==='west'),s=g.S();
      const i=v.homes.findIndex((_,i)=>H.describe(v,i).kind==='private');
      s.time=21.2; atHouse('west',i);
      if(!g.ctx()?.label.includes('두드리기'))return false;
      H.enter(v,i);stepFrames(25);
      if(!D.pending() || !D.threshold(H.door(v,i)).solid)return false;
      stepFrames(95);
      if(D.pending() || D.outside() || !D.threshold(H.door(v,i)).solid)return false;
      s.time=19.1; H.enter(v,i);stepFrames(35);
      if(!D.pending())return false;
      stepFrames(35,1);stepFrames(68);
      return !D.pending() && !D.outside() && !H.inside() && !g.npc('hHost');}""")
    guest = run("""()=>{
      const g=G.Game,H=G.Homes,s=g.S(),v=H.allV().find(v=>v.id==='west');s.time=19.1;
      const i=v.homes.findIndex((_,j)=>H.describe(v,j).kind==='private');
      atHouse('west',i);g.pressAction();stepFrames(39);
      if(H.doors.outside() || !H.doors.pending())return;
      stepFrames(92);
      if(!g.npc('hHost')?.vis || H.inside() || !H.doors.outside())return;
      return [i,stepFrames(39,-.68)];
    }""")
    print("guest", guest, flush=True)
    assert guest and guest[1][3] and run("!!G.Game.npc('hHost')")
    reload_room(True)
    # A family member can welcome the player even if the owner is working.
    # When the host is that owner, never draw a duplicate in the doorway.
    assert run("""()=>{const g=G.Game,H=G.Homes,h=g.S().flags.inHouse;
      const v=H.allV().find(v=>v.id===h.v), n=g.npc('hHost'),o=g.npc(H.ownerOf(v,h.i)?.id);
      if (!o || !h.guest?.own)return n.name!==o?.name;
      const {vis,schedHidden}=o;
      Object.assign(o,{vis:true,schedHidden:false});
      const hidden=!n.d.show();o.schedHidden=true;
      const inside=n.d.show();Object.assign(o,{vis,schedHidden});return hidden && inside;}""")
    run("G.Game.S().time=11;gotoPoint(-22,-71);stepFrames(6)")
    assert run("!G.Homes.inside() && !G.Game.npc('hHost')")
    assert run("""()=>{const sp=G.Game.EP().specials.find(v=>v.id==='lore_lotus'), s=G.Game.S();
      const fresh=sp.label(s);(s.flags.lore||={}).lotus=1;
      return fresh.includes('첫 발견') && sp.label(s).startsWith('다시 읽기');}""")
    npc = run("""()=>{const p=G.Game.npc('twSen');return gotoPoint(p.x+0.87,p.z,Math.PI/2);}""")
    print("long press", npc, flush=True)
    assert npc[2] == 'npc:twSen'
    page.keyboard.down("e")
    assert run("!rgHold.hidden && rgHold.textContent.includes('세누')")
    page.wait_for_timeout(285)
    assert not run("G.Regard.on")
    page.wait_for_function("G.Regard.on")
    page.keyboard.up("e")
    assert run("G.Regard.cur.id==='twSen' && rgHold.hidden")
    page.keyboard.press("Escape")
    assert not run("G.Regard.on")
    page.keyboard.down("e")
    run("dispatchEvent(new Event('blur'))")
    page.keyboard.up("e")
    page.wait_for_timeout(510)
    assert run("!G.Regard.on && !G.UI.busy() && rgHold.hidden")
    # Play each beat at its real location. Skip camera time, never apply story flags by hand.
    run("""()=>{
      window.playBeat=(id,i)=>{
        const g=G.Game,s=g.S(),q=g.EP().quests[id],pt=q.loc(s);
        const r=gotoPoint(pt.x+0.91,pt.z,Math.PI/2);
        if (r[2]!==id+i) throw Error('unreachable '+id+' '+JSON.stringify(r));
        g.ctx().use();stepFrames(2);
      };
      window.skipShots=()=>{
        const cine=G.Cine;if(!cine.on) throw Error('no shots');
        for (const sh of cine.shots) for (const k of ['cam','look']){
          if(Array.isArray(sh[k])&&!sh[k].every(Number.isFinite))throw Error('invalid shot '+k);
        }
        cine.skipAll();
      };
      window.choose=t=>{
        const b=[...document.querySelectorAll('#dChoices button')].find(b=>b.textContent.includes(t));
        if(!b || !G.UI.inDialog()) throw Error('missing choice '+t);
        b.click();
      };
    }""")
    for name, first, last, outcome in [('twScale', '눈금', '직접', 1), ('twSlate', '야자나무', '집 위', 0), ('twWind', '느슨', '푸른', 1)]:
        print("story", name, flush=True)
        assert run("id=>G.Life.avail(G.Game.S(),id)", name)
        run("id=>{G.Life.accept(id); playBeat(id,0);skipShots();}", name)
        page.wait_for_function("!dChoices.hidden && dChoices.childElementCount>0", timeout=4000)
        run("t=>choose(t)", first)
        if name == 'twScale':
            run("skipShots()")
        run("id=>playBeat(id,1)", name)
        page.wait_for_function("!dChoices.hidden && dChoices.childElementCount>0", timeout=4000)
        run("t=>choose(t)", last)
        run("skipShots()")
        assert run("""([id,n])=>{const s=G.Game.S();return s.flags.lettersHome[id]===n &&
              !s.side.act[id] && s.side.done[id]===s.day && !G.Life.avail(s,id) && s.step==='j_end';}""",[name,outcome])
    assert run("!G.Life.avail(G.Game.S(),'twDawn')")
    assert run("""()=>{const g=G.Game,s=g.S();s.day++;stepFrames(6);
      if(!G.Life.avail(s,'twDawn') || g.npc('twNef').vis || !g.npc('twGuest').vis)return false;
      G.Life.accept('twDawn');playBeat('twDawn',0);skipShots();
      return s.side.done.twDawn===s.day && !G.Life.avail(s,'twDawn');}""")
    # A neighbour crossing the landing must not take over a deliberate
    # opening gesture. A turn away from the latch still selects the neighbour.
    crowd = run("""()=>{
      const g=G.Game,H=G.Homes,s=g.S(),p=g.P,v=H.allV().find(v=>v.id==='west');
      s.time=19.1;atHouse('west',3);
      const d=H.door(v,3);
      // A deterministic close pass at the same side as the west boatman.
      const crossing=()=>[{d:.34-.6,x:p.x+.34*Math.cos(d.a),z:p.z-.34*Math.sin(d.a),
                           npc:'visitor',key:'npc:visitor',label:'말하기'}];
      g.CTX.push(crossing);
      const at=face=>{for(let i=0;i<8;i++){p.face=face;stepFrames(1)}return g.ctx()?.key};
      const result=[at(d.a+Math.PI/2),at(d.a+Math.PI)];
      g.CTX.pop();return result;
    }""")
    print('visitor next to door',crowd,flush=True)
    assert crowd == ['npc:visitor','house'], crowd
    # Check every real threshold. Visit shared spaces after dark. For
    # private addresses wait for an adult's reply at the evening meal.
    doors = run("""()=>{
      const g=G.Game,H=G.Homes,D=H.doors,s=g.S(),w=g.W(),blocked=[],waits=[];
      let count=0;
      for(const v of H.allV())for(let i=0;i<v.homes.length;i++){
        const {kind,k}=H.describe(v,i), priv=kind==='private';
        const d=H.door(v,i);count++;
        if(!d || !D.threshold(d)){blocked.push([k,'address']);continue;}
        s.time=priv ? 19.1 : 22.2;
        atHouse(v.id,i);stepFrames(8);
        if((g.ctx()?.key==='house')!==priv){blocked.push([k,g.ctx()?.key]);continue;}
        if(priv){
          stepFrames(20,-.72);
          if(!D.threshold(d).solid || D.outside() || D.pending())blocked.push([k,'pushed through private door']);
          g.pressAction();stepFrames(25);
          if(!D.threshold(d).solid || D.outside())blocked.push([k,'early release']);
          stepFrames(132);
        }else{
          for(let j=0;j<78 && !D.outside();j++)stepFrames(1,-.72);
          stepFrames(16);
          if(D.pending() || g.ctx()?.key==='hShut')blocked.push([k,'public knock']);
        }
        if(!D.outside() || D.threshold(d).solid){blocked.push([k,'closed',g.P.x,g.P.z,D.threshold(d).angle,g.ctx()?.key]);D.close();continue;}
        const h=D.visit(), [x,z]=H.point(h,0,0);
        if(w.roofAt(x,z,D.floor(h))?.k!=='home')blocked.push([k,'roof']);
        stepFrames(40,-.72);
        if(s.flags.inHouse!==h || !h.inPlace)blocked.push([k,'walk in']);
        const host=!!g.npc('hHost'); // (an old shelter has none)
        stepFrames(54,.94);stepFrames(6);
        // The host stays in the room while the leaf still swings, and is gone once it is shut.
        if(H.inside() || !D.threshold(d).solid || !!g.npc('hHost')!==(host && D.threshold(d).angle>0))blocked.push([k,'walk out']);
        // The leaf waits for the lens that still follows him out, so he walks on a little where the street is steep.
        let late=0;for(;late<40 && D.threshold(d).angle;late++)stepFrames(1);
        const held=D.threshold(d).angle;
        for(let j=0;j<24 && D.threshold(d).angle;j++)stepFrames(1,.94);
        for(let j=0;j<40 && D.threshold(d).angle;j++)stepFrames(1);
        if(held)waits.push([k,+held.toFixed(2),!!D.lens(),+Math.hypot(g.CAM.x-g.P.x,g.CAM.z-g.P.z).toFixed(2),+Math.hypot(g.P.x-d.x,g.P.z-d.z).toFixed(2)]);
        if(g.npc('hHost') || D.threshold(d).angle)blocked.push([k,'host after the door']);
      }
      return [count,blocked,waits];
    }""")
    print("tested doors", doors, flush=True)
    assert doors[0] > 0 and not doors[1] and len(doors[2]) < 4, doors
    assert not errors, errors


if __name__ == '__main__':
    handler = partial(QuietHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 430, "height": 820}, has_touch=True, is_mobile=True, locale="ko-KR", service_workers="block")
        page.set_default_timeout(75000)
        check(page, server.server_port)
        browser.close()
        server.shutdown()
    print("Home, neighbours, examine and four village stories passed.")
