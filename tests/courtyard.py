"""Run with Python Playwright and CHROMIUM set as in journey.py. Fresh, isolated save."""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright


def check(page, port):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""const raf0 = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = f => f.name === 'loop' ? 0 : raf0(f);""")
    page.route('https://fonts.**', lambda r: r.abort())
    page.goto(f'http://127.0.0.1:{port}/?sw=0', wait_until='domcontentloaded')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    run = page.evaluate
    run("""() => {
        const g = G.Game, ep = g.EP(), L = G.Life, C = G.Cine;
        G.Title.solo = 0; ep.start.step = 'p_wake'; g.start('joseph', false);
        let clock = performance.now();
        const s = g.S(), sim = n => { while (n--) g.frame(clock += 1000/30); };
        // Keep the real simulation, camera and geometry, omitting only GPU submission.
        G.R.render = () => {};
        const visit = (pt, key) => {
            g.teleport(pt.x, pt.z + 1.6, Math.PI); sim(4);
            if (g.ctx()?.key !== key) throw Error(key + ' blocked by ' + g.ctx()?.key);
            g.pressAction(); sim(13);
        };
        s.time = 11;
        Object.assign(window, {g, ep, s, sim, C, L, visit});
        sim(3);
    }""")
    assert run("!L.avail(s,'yardWing') && !g.npc('yardMiu').vis")

    def talk(quest, offer):
        run("""id => { const k = ep.quests[id].giver; visit(g.npc(k), 'npc:' + k); }""", quest)
        assert run("G.UI.inDialog()")
        for _ in range(20):
            if offer and run("!!document.querySelector('#dChoices button')"):
                run("document.querySelector('#dChoices button').click()")
                break
            if not run("G.UI.inDialog()"):
                break
            page.wait_for_timeout(190)
            run("G.UI.advance()")
        assert run("C.on && !G.UI.busy()"), quest
        run("C.skipAll(); sim(2)")

    def action(quest, part, picks):
        run("""([id,k]) => {
            const target = g.sideTarget();
            visit(target, id + k);
            if (!C.on) throw Error(id+' no scene');
        }""", [quest, part])
        for i in picks:
            run("""i => {
                for (let j=0; C.on && !document.getElementById('cineAsk') && j<12; j++) C.update(30);
                sim(1);
                const b = document.querySelectorAll('#cineAsk button')[i];
                if (!b || !b.offsetWidth) throw Error('Missing choice ' + i);
                b.click(); sim(2);
            }""", i)
        run("C.skipAll(); sim(2)")
        assert run("([id,k])=>s.side.act[id].part===k", [quest, part + int(bool(picks))])

    run("s.step='f_servant';sim(3)")
    for q, moves in [('yardWing', [[0, 2, 1, 0, 1], [1]]),
                     ('yardBeat', [[1, 0, 1, 0], [0]]),
                     ('yardAnswer', [[0], [0]]),
                     ('yardGame', [[1], [0, 2], [0]])]:
        if q == 'yardAnswer':
            run("s.step='f_years';sim(3)")
            assert run("!g.npc('yardMiu').vis && s.flags.courtyard.yardWing==='wave'")
        assert run("id=>L.avail(s,id) && G.QuestMap.list().some(m=>m.id===id)", q)
        talk(q, True)
        assert run("id=>L.tracked(s).id===id", q)
        for k, choices in enumerate(moves):
            if q == 'yardWing' and k == 1:
                run("s.step='c2_store';sim(3)")
                assert run("!L.active(s).includes('yardWing') && !g.npc('yardMiu').vis")
                run("s.step='f_steward';sim(3);L.goal('yardWing')")
                assert run("L.tracked(s).st.part===1")
            if k == 0:
                action(q, k, [])  # Skipping a decision must not advance it.
            action(q, k, choices)
        assert run("id=>L.qOk(s,id)", q)
        talk(q, False)
        assert run("id=>s.side.done[id]===s.day && !s.side.act[id] && !L.avail(s,id)", q)
    assert run("s.flags.courtyard.yardGame==='invite' && s.flags.courtyard.yardAnswer==='pair'")
    assert run("""() => {
        const saved = g.readSlot('joseph');
        return ['yardWing','yardBeat','yardAnswer','yardGame'].every(id =>
            saved.side.done[id] === s.day &&
            saved.flags.courtyard[id] === s.flags.courtyard[id]);
    }""")
    assert not errors, errors


if __name__ == '__main__':
    handler = partial(QuietHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                                is_mobile=True, locale='ko-KR', service_workers='block')
        page.set_default_timeout(75000)
        check(page, server.server_port)
        browser.close()
        server.shutdown()
    print('Four courtyard requests, interruptions, choices and hand-ins passed.')
