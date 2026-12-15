"""Local smoke test. Run python tools/smoke.py with Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import DEVNULL, run
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass  # Skipping the intro cancels its video request.


def chromium_path(pw):
    managed = Path(pw.chromium.executable_path)
    if managed.is_file():
        return str(managed)
    system = which("chromium") or which("chromium-browser")
    if system and run([system, "--version"], stdout=DEVNULL, stderr=DEVNULL).returncode == 0:
        return system
    return None  # Let Playwright locate its headless shell.


def desktop(page, base):
    page.goto(base)
    page.locator("#loading").wait_for(state="hidden", timeout=90000)
    if not page.evaluate("window.canPlay3D() && !document.querySelector('#lightShift')"):
        raise RuntimeError("Expected WebGL 2, got fallback")
    page.locator("#firstLight[open] #beginShift").click()
    page.locator("#skipFilm").click()
    expect(page.locator("#hud")).to_be_visible()


def mobile(page, base):
    page.goto(base + "#short")
    actions = page.locator("#lightActions")
    actions.get_by_role("button", name="Начать смену", exact=True).tap()
    expect(page.locator("#lightHead")).to_have_text("Три посылки")
    actions.get_by_role("button", name="Шерстяные носки").tap()
    page.reload()
    actions.get_by_role("button", name="Продолжить смену", exact=True).tap()
    expect(page.locator("#lightHead")).to_have_text("Три посылки")
    expect(actions.get_by_role("button", name="Шерстяные носки")).to_be_disabled()
    if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
        raise RuntimeError("Horizontal overflow on mobile")


def duel(page, base):
    # Exercise the game's local two-tab transport without contacting PeerJS Cloud.
    def open_local(tab, url):
        tab.goto(url)
        if not tab.evaluate("delete window.Peer"):
            raise RuntimeError("PeerJS Cloud must be disabled for the local test")

    open_local(page, base + "duel.html")
    page.locator("#tt").tap()
    guest = page.context.new_page()
    open_local(guest, page.locator("#link").input_value())
    guest.get_by_role("button", name="Присоединиться").tap()
    page.get_by_role("button", name="Начать матч").tap()
    for tab in (page, guest):
        expect(tab.locator("#board")).to_be_visible()


def check(browser, base, test):
    touch = test != desktop
    width, height = (390, 844) if touch else (1280, 720)
    with browser.new_context(viewport={"width": width, "height": height},
                             is_mobile=touch, has_touch=touch, reduced_motion="reduce") as ctx:
        errors = []
        local = (base, "blob:" + base, "data:")
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(local) else r.abort())
        ctx.on("weberror", lambda e: errors.append(str(e.error)))
        ctx.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        ctx.on("requestfailed", lambda r: errors.append(f"{r.failure} {r.url}")
               if r.failure != "net::ERR_ABORTED" else None)
        ctx.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        try:
            test(ctx.new_page(), base)
        finally:
            for error in errors:
                print(test.__name__, error)
        if errors:
            raise RuntimeError(f"{test.__name__}: {len(errors)} browser error(s)")
        print(f"OK {test.__name__} {width}x{height}", flush=True)


def main():
    handler = partial(Handler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with pw.chromium.launch(executable_path=chromium_path(pw),
                                    args=["--enable-unsafe-swiftshader"]) as browser:
                for test in (mobile, duel, desktop):
                    check(browser, f"http://127.0.0.1:{server.server_port}/", test)
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
