"""Whoever walks with him sits down at the fire with him and gets a share of the meal. CHROMIUM as in journey.py."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(p, port):
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0', timeout=90000)
    p.wait_for_selector('#eps:not(.wait) [data-start]', timeout=90000)
    run = p.evaluate
    run(BOOT)
    run("""()=>{const g=G.Game,s=g.S();s.flags.dq=Object.assign(s.flags.dq||{},{boy:2});s.time=14;
      window.fire=(g.EP().stations||[]).filter(q=>q.type==='fire'&&!q.oven&&!q.torchOnly&&(!q.on||q.on(s,g))&&q.x<0).sort((a,b)=>Math.hypot(a.x+30,a.z+80)-Math.hypot(b.x+30,b.z+80))[0];
      if(!fire)throw Error('no fire');gotoPoint(fire.x+2.6,fire.z+1.2,0);stepFrames(5);
      const b=window.boy=g.npc('dqBoy');if(!b)throw Error('no boy');b.d.show=()=>true;b.x=fire.x+4;b.z=fire.z+2.4;g.npcFollow('dqBoy',true);stepFrames(2);}""")
    # cooking at once, without sitting down: he takes a place meanwhile
    r = run("""()=>{G.Hearth.open(fire);stepFrames(2);const w=G.Share.with();return [w.includes('dqBoy'),/^(sitg|stool)/.test(boy.act||''),Math.hypot(boy.x-fire.x,boy.z-fire.z)<3.4]}""")
    assert r == [True, True, True], r
    run("()=>{document.getElementById('cookUI').hidden=true;G.UI.setBusy('cook',false)}")
    p.wait_for_function("!G.Fireside.fireOf()")
    assert run("[boy.follow,boy.act||null]") == [True, None]
    # sitting down: he comes too, and is among those who are given food
    run("G.Fireside.sit(fire)")
    p.wait_for_function("!!(G.Fireside.ring()&&G.Fireside.ring().cam)")
    r = run("()=>{stepFrames(900);return [G.Fireside.company().includes('dqBoy'),G.Share.with().includes('dqBoy'),boy.follow]}")
    assert r == [True, True, False], r
    # away from any fire: he rests, they rest; he sets off, they set off
    p.reload(timeout=90000)
    p.wait_for_selector('#eps:not(.wait) button', timeout=90000)
    run('G.Game.setSlot(2)')
    run(BOOT)
    run("""()=>{const g=G.Game,s=g.S();s.flags.dq=Object.assign(s.flags.dq||{},{boy:2});s.time=14;gotoPoint(-8,70,.4);stepFrames(5);
      const b=window.boy=g.npc('dqBoy');b.d.show=()=>true;b.x=-6;b.z=68;g.npcFollow('dqBoy',true);stepFrames(2);}""")
    r = run("""()=>{const P=G.Game.P,o=[];G.Acts.play('sitg');stepFrames(260);o.push(boy.act,G.Together.who().join(),boy.follow);
      boy.emote={k:'wave',t:0,dur:9};stepFrames(2);o.push(boy.emote);
      const k='bread';G.Game.give(k,2,true);G.Game.eat(k);stepFrames(4);o.push(boy.act);stepFrames(420);
      G.Acts.play('lie');stepFrames(400);o.push(boy.act);
      G.Acts.stop();P.x+=1.5;stepFrames(90);o.push(boy.act||null,G.Together.who().length);
      stepFrames(200);const had=G.Game.inv(k);G.Game.eat(k);const e0=boy.emote&&boy.emote.k;stepFrames(4);o.push(e0);window.DBG=[had,G.Game.inv(k),e0,boy.emote,boy.act,Math.hypot(boy.x-P.x,boy.z-P.z),!!boy._tog,boy.talking];return o;}""")
    assert r == ['sitg', 'dqBoy', True, None, 'sit_eat', 'lie', None, 0, 'eat'], (r, run('DBG'))
    # a nap by day keeps the coming night from counting as sleepless; without one it counts; before dawn he sleeps until morning
    r = run("""()=>{const g=G.Game,s=g.S(),o=[],f0=G.UI.fade;G.UI.fade=(m,e)=>{m&&m();e&&e()};s.step='j_end';
      const over=()=>{s.time=29.99;let n=0;const d=s.day;while(s.day===d&&n++<600){stepFrames(1)}o.push(G.Rest.n())};
      s.flags.vigil={n:0,h:13};s.time=13;G.Rest.nap('fire');over();over();
      s.flags.vigil={n:0,h:5};s.time=29;const d=s.day;G.Rest.judge=()=>({q:'open',block:''});G.Sleep.bad=()=>'';G.Sleep.sky=(t,cb)=>cb();G.Sleep.go('fire');stepFrames(40);o.push(s.day-d,G.Rest.n());G.UI.fade=f0;return o}""")
    assert r == [0, 1, 1, 0], r
    assert not errors, errors[:3]


if __name__ == '__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(90000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
    print('Those who walk with him sit and eat with him.')
