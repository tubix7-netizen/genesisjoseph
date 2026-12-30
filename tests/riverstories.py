"""Nile errands, pauses, skipping, persistence and public building floors.
Run with Python Playwright and CHROMIUM set as for journey.py.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright


def check(page, port):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and
            "Failed to load resource" not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>f.name==='loop'?0:raf0(f);""")
    page.route("https://fonts.**", lambda r: r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0", wait_until="domcontentloaded")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    run = page.evaluate
    run("""() => {
        const g=G.Game, ep=g.EP(), L=G.Life, C=G.Cine;
        G.Title.solo=0; ep.start.step='p_wake'; g.start('joseph',false);
        const s=g.S(); s.time=11;
        // Exercise real world assembly and camera transforms without submitting every frame.
        G.R.render=scene => {
          if (C.on && !scene.cam.concat(scene.target).every(Number.isFinite)) throw Error('camera');
        };
        let clock=performance.now();
        const tick=(n=1,ms=50)=>{while(n--) g.frame(clock+=ms)};
        const go=(x,z)=>{g.teleport(x,z,Math.PI); tick(3); return g.ctx()?.key};
        const use=(id,x,z)=>{
          const target=g.sideTarget();
          const key=go(x ?? target.x,(z ?? target.z)+1.05);
          if (!key?.startsWith('bank:river_'+id+':')) throw Error(id+' blocked by '+key);
          g.pressAction(); tick(3);
        };
        const finish=skip=>{
          if (!C.on) throw Error('no scene');
          const i=C.i;
          tick(1,180000);
          if (!C.on || C.i!==i) throw Error('jumped after pause');
          if (skip) C.skipAll();
          else for(let j=0;j<15 && C.on;j++) {tick(10); C.update(30)}
          tick(2);
          if (C.on || g.cineOn || G.UI.busy()) throw Error('scene did not release');
        };
        Object.assign(window,{g,ep,L,C,s,tick,go,use,finish}); tick(3);
    }""")
    assert run("!L.avail(s,'river_sail') && !g.npc('rvGrandchild').vis")
    assert run("""() => {
        const w=g.W();
        for (const b of G.Bldg.list) {
            const y=w.heightAt(b.x,b.z);
            for (const u of [-2.7,0,2.7]) for(const v of [-1,0,1.5]) {
                const h=w.heightAt(b.x+u*Math.cos(b.ry)+v*Math.sin(b.ry),
                                   b.z-u*Math.sin(b.ry)+v*Math.cos(b.ry));
                if (Math.abs(h-y)>0.06) return false;
            }
        }
        return G.Bldg.list.length===3;
    }""")
    run("s.step='c5_year1'; tick(3)")
    assert run("L.avail(s,'river_sail') && !L.avail(s,'river_basket') && !L.avail(s,'river_pipes')")
    run("s.step='j_end'; s.flags.free=1; tick(3)")

    def take(key):
        quest = 'river_' + key
        run("""id => {
            const n=g.npc(ep.quests[id].giver);
            const p=go(n.x+1.4,n.z+0.3);
            if (p!=='npc:'+n.id) throw Error('blocked giver '+p);
            g.pressAction(); tick(14);
        }""", quest)
        assert run("G.UI.inDialog()")
        for _ in range(20):
            if run("!!document.querySelector('#dChoices button')"):
                run("document.querySelector('#dChoices button').click(); tick(2)")
                break
            page.wait_for_timeout(190)
            run("G.UI.advance()")
        assert run("id=>L.tracked(s)?.id===id && !G.UI.busy()", quest)

    take("sail")
    run("use('sail',-81.7,-37)")
    assert run("g.readSlot('joseph').side.act.river_sail.color===2")
    run("use('sail'); finish(false)")
    assert run("s.flags.riverSail===2 && !L.avail(s,'river_sail')")
    take("basket")
    run("use('basket'); finish(true)")
    assert run("g.readSlot('joseph').side.act.river_basket.k===1")
    run("use('basket'); finish(true)")
    assert run("g.npc('rvLittle').vis && !g.P.emote && !g.npc('rvLittle').walk")
    take("pipes")
    run("use('pipes',-112.6,25)")
    assert run("s.side.act.river_pipes.k===0")
    run("use('pipes');use('pipes');use('pipes');finish(false)")
    assert run("""() => {
        const saved=g.readSlot('joseph');
        return saved.step==='j_end' && saved.flags.riverSail===2 &&
          ['river_sail','river_basket','river_pipes'].every(id =>
            !saved.side.act[id] && saved.side.done[id]===s.day && !L.avail(s,id)) &&
          !g.npc('rvYoung').act && !g.npc('rvOld').act;
    }""")
    assert not errors, errors


if __name__ == "__main__":
    handler = partial(QuietHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True,
                                is_mobile=True, locale="ko-KR", service_workers="block")
        page.set_default_timeout(75000)
        check(page, server.server_port)
        browser.close()
        server.shutdown()
    print("Nile errands, pauses, scene skipping, saved results and public floors passed.")
