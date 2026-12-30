"""Browser smoke test. Run with Python Playwright and Chromium (or set CHROMIUM)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 and r.url.startswith("http://127.") else None)
    # Exercise the real world build and DOM. Step the HUD explicitly so a software
    # renderer can run the same touch tests without rendering a 3D frame every tick.
    page.add_init_script("""const raf0 = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => fn.name === 'loop' ? 0 : raf0(fn);""")
    page.route("https://fonts.**", lambda route: route.abort())
    page.goto(f"http://127.0.0.1:{server.server_port}/?sw=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('32px Journey', '약속의 길')")
    page.locator("[data-start]").click()
    page.wait_for_function("G.Game.mode === 'play'")
    assert page.evaluate("G.Game.S().step === 'p_dream' && !!G.Cine.on")
    # Set up a road save in this isolated browser profile only.
    page.evaluate("""() => {
      G.Game.S().step = 'p_road'; G.Game.S().flags.opened = 1;
      G.Game.P.x = 176; G.Game.P.z = 152; G.Game.save(true);
    }""")
    page.reload()
    page.wait_for_selector("#eps:not(.wait) [data-view=cont]")
    page.click("[data-view=cont]")
    for w, h in [(320, 568), (390, 844), (844, 390), (1240, 768)]:
        page.set_viewport_size({"width": w, "height": h})
        assert page.evaluate("""() => [...document.querySelectorAll('.ep button')].every(el => {
          let r=el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight+1 && r.right <= innerWidth+1;
        })"""), (w, h)
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("[data-go]")
    page.wait_for_function("G.Game.mode==='play' && !G.UI.busy()")
    assert page.evaluate("G.Game.S().step === 'p_road'")
    page.evaluate("""() => {
      const old = G.Atlas.places;
      G.Atlas.places = (...a) => window.names = old(...a);
      window.redraw = () => { for(let i=0; i<3; i++) G.UI.frame(.04); };
      G.MapFog.markName('헤브론 골짜기','seen',true); G.UI.bigMap(); redraw();
    }""")
    page.wait_for_selector("#bmC")
    page.evaluate("Promise.all(bigmap.getAnimations({subtree:true}).map(a=>a.finished))")
    page.evaluate("redraw()")
    assert page.evaluate("names.every(({p})=>G.UI.placeKnown(p, G.Game.S()))")
    coord = page.evaluate("""() => {
      const r=bmC.getBoundingClientRect(), {b}=names.find(({p})=>p.n==='헤브론 골짜기');
      return [r.left+(b[0]+b[2])/2, r.top+(b[1]+b[3])/2];
    }""")
    page.touchscreen.tap(*coord)
    assert page.evaluate("G.Game.S().wp?.n === '헤브론 골짜기'")
    page.click("#bmClr")
    assert page.evaluate("G.Game.S().wp === null")
    page.click("#bmZi")
    page.evaluate("redraw()")
    page.mouse.move(165, 410)
    page.mouse.down()
    page.mouse.move(245, 510, steps=4)
    page.mouse.up()
    page.evaluate("redraw()")
    assert page.evaluate("!G.Game.S().wp")
    # Use two real touch points, including a lift with no following movement.
    cdp = page.context.new_cdp_session(page)
    page.evaluate("""() => {
      const draw = G.Atlas.draw;
      G.Atlas.draw = (...a) => { window.scaleNow = a[5]; draw(...a); };
      redraw();
    }""")
    before = page.evaluate("window.scaleNow")
    for event, coords in [("touchStart", [145, 215]), ("touchMove", [125, 235]), ("touchEnd", [])]:
        cdp.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": [
            {"x": x, "y": 360, "id": i} for i, x in enumerate(coords)]})
    page.evaluate("redraw()")
    assert page.evaluate("window.scaleNow") > before * 1.45
    assert page.evaluate("!G.Game.S().wp")
    page.click("#bmZo")
    page.click("#bmMe")
    page.click('#qmChips [data-c="main"]')
    page.evaluate("redraw()")
    page.wait_for_selector("#qmCard")
    assert page.locator("#bmC").bounding_box()["height"] > 200
    page.click("#bmX")
    assert page.evaluate("bigmap.hidden && !G.UI.busy()")
    page.keyboard.press("m")
    page.wait_for_selector("#bmC")
    page.keyboard.press("Escape")
    assert page.evaluate("bigmap.hidden && !G.UI.busy()")
    # Notes and an ordered two-stop route survive a real reload of this slot.
    page.evaluate("""() => {
        G.MapFog.markName('서쪽 마을','seen',true);
        G.UI.bigMap(); redraw();
    }""")
    page.click("#fmFind")
    page.click("[data-cat=home]")
    page.locator("#fmItems .fmPlace").first.click()
    assert "노크" in page.inner_text("#fmCard")
    page.click("[data-do=go]")
    first = page.evaluate("G.Game.S().wp.n")
    page.click("#fmFind")
    page.click("[data-cat=world]")
    page.fill("#fmQuery", "베틀")
    page.locator("#fmItems .fmPlace").first.click()
    page.click("[data-do=append]")
    page.click("[data-do=note]")
    page.fill("#fmName", "베틀 <한낮>")
    page.fill("#fmMemo", "실을 가져오기")
    page.click("#fmNote [type=submit]")
    assert page.text_content("#fmCard strong") == "베틀 <한낮>"
    page.click("#fmPlan")
    page.click("[data-up]")
    assert page.evaluate("G.Game.S().wp.n") == "베틀"
    assert page.evaluate("G.Game.S().wp.stops[0].n") == first
    page.click("[data-fit]")
    for w, h in [(320, 568), (844, 390), (1240, 768), (390, 844)]:
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("redraw()")
        for selector in ("#bmX", "#fmPlan", "#bmMe", "#bmC"):
            r = page.locator(selector).bounding_box()
            assert r["x"] >= 0 and r["x"] + r["width"] <= w + 1, (w, h, selector, r)
            assert r["y"] >= 0 and r["y"] + r["height"] <= h + 1, (w, h, selector, r)
    page.click("#bmX")
    page.reload()
    page.wait_for_selector("#eps:not(.wait) [data-view=cont]")
    page.click("[data-view=cont]")
    page.click("[data-go]")
    page.wait_for_function("G.Game.mode==='play' && !G.UI.busy()")
    assert page.evaluate("G.Game.S().flags.mapPins[0].note") == "실을 가져오기"
    assert page.evaluate("G.Game.S().wp.n") == "베틀"
    page.evaluate("""() => {
      const g=G.Game, p=g.S().wp;
      g.teleport(p.x,p.z,0); g.target();
    }""")
    assert page.evaluate("G.Game.S().wp.n") == first
    assert page.evaluate("!G.Game.S().wp.stops")

    assert not errors, errors


if __name__ == "__main__":
    handler = partial(QuietHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True,
                                locale="ko-KR", service_workers="block")
        page.set_default_timeout(60000)
        check(page)
        browser.close()
        server.shutdown()
    print("Opening, slots, road save, map markers, pan, pinch quest card, route, notes and resume passed.")
