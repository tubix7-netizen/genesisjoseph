"""A broken upgrade must not displace a playable offline page.

Run with the CHROMIUM setting from journey.py. BROWSER=webkit also works
with Playwright WebKit. All storage, files and requests stay in the fixture.
"""
from journey import QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright
import re
import tempfile
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
VERSION = re.search(r'js/main\.js\?v=([\w.-]+)', (ROOT / 'index.html').read_text())[1]


class Fixture(QuietHandler):
    def do_GET(self):
        path = urlsplit(self.path)
        version = self.server.version
        route = path.path.removeprefix('/test/')
        mime = 'text/javascript'
        status = 200
        if route in ('', 'index.html'):
            mime = 'text/html'
            status = self.server.status
            src = f"""<!doctype html><title>{version}</title>
            <script src="js/fast.js?v={version}"></script>
            <script src="js/required.js?v={version}"></script>
            <script src="js/main.js?v={version}"></script>
            <link rel="stylesheet" href="assets/test.css?v={version}">"""
        elif route in ('sw.js', 'js/fast.js'):
            src = (ROOT / route).read_text().replace(VERSION, version)
        elif route == 'js/required.js':
            if self.server.hold and path.query == 'v='+VERSION:
                status = 503
                self.server.failed += 1
            src = 'window.readyDependency = true'
        elif route == 'js/main.js':
            src = f'window.booted = !!window.readyDependency && "{version}"'
        elif route == 'assets/test.css':
            mime = 'text/css'
            src = 'body { line-height: 17px; }'
        else:
            status, src = 404, ''
        data = src.encode()
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def ready(page, url, version):
    page.goto(url)
    assert page.title() == version
    assert page.evaluate('window.booted') == version
    assert page.evaluate("getComputedStyle(document.body).lineHeight") == '17px'
    assert page.evaluate("localStorage.getItem('test-slot')") == 'saved'


def check(browser_type, options):
    with tempfile.TemporaryDirectory() as profile, ThreadingHTTPServer(('127.0.0.1', 0), Fixture) as srv:
        srv.version, srv.hold, srv.failed, srv.status = 'previous', False, 0, 200
        Thread(target=srv.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{srv.server_port}/test/'
        ctx = browser_type.launch_persistent_context(profile, **options)
        p = ctx.new_page()
        p.set_default_timeout(18000)
        p.goto(url)
        p.evaluate("localStorage.setItem('test-slot','saved')")
        p.wait_for_function('!!navigator.serviceWorker.controller')
        # A failed navigation returns the last complete version. Wait for
        # the first worker to finish copying a handful of local files.
        p.wait_for_timeout(700)
        srv.status = 503
        ready(p, url+'?retry=1', 'previous')

        srv.status, srv.version, srv.hold = 200, VERSION, True
        p.goto(url+'?update=1')
        assert not p.evaluate('window.booted')
        # The parser and background copy each meet the missing script.
        start = time.monotonic()
        while srv.failed < 2 and time.monotonic()-start < 12:
            p.wait_for_timeout(100)
        assert srv.failed >= 2
        p.wait_for_timeout(400)
        srv.status = 503
        ready(p, url+'index.html', 'previous')
        print('Interrupted update kept the old game and slot.', flush=True)

        srv.status, srv.hold = 200, False
        ready(p, url+'?update=2', VERSION)
        p.wait_for_timeout(2200)
        srv.status = 503
        ready(p, url, VERSION)
        ctx.close()
        srv.shutdown()
        srv.server_close()
        # A new browser process must be able to launch with no server.
        ctx = browser_type.launch_persistent_context(profile, **options)
        try:
            p = ctx.new_page()
            p.set_default_timeout(18000)
            ready(p, url+'index.html', VERSION)
            print('Complete update survived an offline cold start.', flush=True)
        finally:
            ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        if os.getenv('BROWSER') == 'webkit':
            check(pw.webkit, {})
        else:
            check(pw.chromium, dict(executable_path=os.getenv('CHROMIUM')))
