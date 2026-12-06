"""Exercise the built tool at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import json
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                page.wait_for_selector("#receipt h2")
                page.locator("#committee").select_option("INDU")
                page.locator("#year").select_option("2021")
                page.locator("#search").fill("Videotron")
                assert "100 gigabytes" in page.locator("#receipt").inner_text()
                page.locator("#reset").click()
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/#budget-timing")
                assert "$14 billion" in page.locator("#receipt").inner_text()
                assert page.locator(".documents a").nth(1).get_attribute("href").endswith("#Int-13529471")
                page.locator("#year").select_option("2023")
                page.locator("#kind").select_option("written")
                page.locator("#search").fill("ombudsman")
                assert "4 days" in page.locator(".dates").inner_text()
                page.locator("#reset").click()
                page.locator(".examples a").last.click()
                page.wait_for_function("document.querySelector('#receipt h2').textContent.includes('Tugboat')")
                assert "Tugboat challenge" in page.locator("#receipt h2").inner_text()
                assert "71 days" in page.locator(".dates").inner_text()
                assert page.locator(".documents a").nth(1).get_attribute("href").endswith("#page=2")
                page.locator("#outcome").select_option("unavailable")
                page.locator("#meeting").select_option("43-1/15")
                assert "Stimulus and household debt" == page.locator("#receipt h2").inner_text()
                page.locator("#outcome").select_option("unlocated")
                assert "No matching" in page.locator("#receipt h2").inner_text()
                page.locator("#meeting").select_option("")
                assert "ineligible CERB" in page.locator("#receipt h2").inner_text()
                page.locator("#outcome").select_option("")
                page.locator("#search").fill("Phoenix")
                assert page.locator("#records a").count() == 3
                page.locator('#records a[href="#phoenix-backlog"]').click()
                assert "Phoenix" in page.locator("#receipt h2").inner_text()
                page.locator("#search").fill("")
                page.locator('#records a[href="#tugboat-legal-costs"]').click()
                page.reload()
                page.wait_for_selector("#receipt h2")
                assert "Tugboat" in page.locator("#receipt h2").inner_text()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/hearings/?q=Canada+Post")
                page.wait_for_selector("#bars button")
                assert page.locator(".hit").count()==7
                page.check("#broad")
                assert "broad=1" in page.url
                assert page.locator(".hit").count()==25
                page.click("#more")
                assert page.locator(".hit").count()>25
                page.locator("#bars button").first.click()
                assert "committee=" in page.url
                page.go_back()
                assert page.locator("#committee").input_value()==""
                page.click("#clear")
                page.check("#reviewed")
                assert page.locator(".hit").count()==22
                page.fill("#q","no such meeting")
                assert "No matching" in page.inner_text("#count")
                page.fill("#q","")
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.locator(".hit>a").first.click()
                assert "Check the original wording" in page.inner_text("article")
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                assert not errors, errors
                browser.close()
            print("Browser checks passed: project subpath, source data, interactive filters and mobile layout")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
