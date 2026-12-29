"""Playwright tests for doors, long presses, and the four village stories.
Run with the same CHROMIUM setting as journey.py. No production save is used.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

BOOT = """()=>{
  G.Main.shouldRun=()=>false; G.Title.solo=0;
  const g=G.Game, ep=g.EP(), P=g.P, H=G.Homes, w=g.W(), Q=g.INPUT, U=G.UI;
  ep.start.step='p_wake'; g.start('joseph',false);
  const s=g.S(); s.time=11; s.step='j_end';s.done=true;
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
    assert run("document.querySelector('.t-ink').naturalWidth===2021")
    start = run(BOOT)
    print("threshold", start, flush=True)
    assert start[2] == 'house' and not any(start[3:])
    blocked = run("stepFrames(24,-0.7)")
    assert blocked[1] > -140 and not blocked[3]
    run("G.Game.ctx().use()")
    assert run("stepFrames(25)")[4]
    step = run("stepFrames(36,-0.65)")
    print("in room", step, flush=True)
    assert step[1] < -140 and step[3] and not any(step[4:])
    assert run("G.Game.S().flags.inHouse.inPlace")
    assert run("""()=>{const s=G.Game.S(); G.Game.save(true);const q=JSON.parse(localStorage.getItem('genesisSave_joseph'));
        return q.flags.inHouse.inPlace && Math.abs(q.player.z-G.Game.P.z)<.01;}""")
    assert run("""()=>{const h=G.Game.S().flags.inHouse;
      return [[-2.5,1.9,'hBed'],[2.4,2,'hChest'],[2.9,-2,'hJar']].every(([x,z,k])=>{
        const [a,b]=G.Homes.point(h,x,z);
        return G.Game.CTX.some(f=>f(G.Game.S(),G.Game)?.some(c=>c.key===k && Math.hypot(c.x-a,c.z-b)<.1)) || gotoPoint(a,b)[2]===k;
      })}""")
    run("gotoPoint(10,-141.2)")
    outside = run("stepFrames(55,0.75)")
    print("on street", outside, flush=True)
    assert outside[1] > -140 and not any(outside[3:])
    # Preserve the game's night rule and ensure a rotated guest room works too.
    assert run("atHouse('west',1); G.Game.S().time=21.1; stepFrames(1); /밤/.test(G.Game.ctx()?.label)")
    guest = run("""()=>{G.Game.S().time=11; const v=G.Homes.allV().find(v=>v.id==='west');
      for (let i=0;i<v.homes.length;i++){
        if(!G.Homes.mayEnter(v,i))continue;
        const d=G.Homes.door(v,i);
        if(!d || atHouse('west',i)[2]!=='house')continue;
        G.Homes.enter(v,i);stepFrames(25);return [i,stepFrames(39,-0.68)];
      }}""")
    print("guest", guest, flush=True)
    assert guest and guest[1][3] and run("!!G.Game.npc('hHost')")
    # The doorway can see the street. An outdoor owner must not also
    # appear at the indoor host position, including after a schedule change.
    assert run("""()=>{const g=G.Game,H=G.Homes,h=g.S().flags.inHouse;
      const v=H.allV().find(v=>v.id===h.v), host=g.npc('hHost'),owner=g.npc(H.ownerOf(v,h.i)?.id);
      if(!owner)return false;
      const {x,z,vis,schedHidden}=owner,d=H.door(v,h.i);
      Object.assign(owner,{x:d.fx,z:d.fz,vis:true,schedHidden:false});
      const hidden=!host.d.show();
      owner.schedHidden=true;
      const inside=host.d.show();
      Object.assign(owner,{x,z,vis,schedHidden});
      return hidden && inside;}""")
    run("gotoPoint(-22,-71);stepFrames(6)")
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
    doors = run("""()=>{
      const g=G.Game, H=G.Homes, s=g.S(), ep=g.EP(), w=g.W(), blocked=[];
      let count=0;
      for(const v of H.allV())for(let i=0;i<v.homes.length;i++){
        const d=H.door(v,i), h={v:v.id,i,L:H.layoutOf(v,i),t:v.mine?'mine':'bake'};
        const key=v.id+':'+i; count++;
        if (!d){blocked.push([key,'open']);continue;}
        g.teleport(d.fx,d.fz,d.a+Math.PI);
        if (!H.doors.open(d,h,()=>{}) || !H.doors.outside()){blocked.push([key,'open']);continue;}
        for(let j=0;j<6;j++)ep.update(.1,s,g,j*.1);
        const dx=Math.sin(d.a),dz=Math.cos(d.a),pt={x:d.fx,z:d.fz};
        for(let j=0;j<32;j++)w.move(pt,-dx*.05,-dz*.05,.38,g.P.y);
        if(pt.hit && Object.values(g.ENT.npcs).some(n=>n.col===pt.hit)){
          // The household needs actual animation frames to step out of the way.
          stepFrames(42);pt.x=d.fx;pt.z=d.fz;pt.hit=null;
          for(let j=0;j<32;j++)w.move(pt,-dx*.05,-dz*.05,.38,g.P.y);
        }
        const [x,z]=H.point(h,0,0);
        if((d.x-pt.x)*dx+(d.z-pt.z)*dz<.25 || w.roofAt(x,z,H.doors.floor(h))?.k!=='home')blocked.push([key,(d.x-pt.x)*dx+(d.z-pt.z)*dz,pt.hit?.x,pt.hit?.z,pt.hit?.w,pt.hit?.r,Object.values(g.ENT.npcs).find(n=>n.col===pt.hit)?.id]);
        H.doors.close();
      }
      return [count,blocked];
    }""")
    print("tested doors", doors, flush=True)
    assert doors[0] > 0 and not doors[1], doors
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
