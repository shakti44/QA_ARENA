"""Files that make Selenium and Playwright challenges runnable in the sandbox, with no internet.

Each run gets three of our files next to the learner's test file:

* ``pages.py``: the practice site for this run (the correct one, or a version with one planted bug).
* ``serve.py``: a tiny web server, started in its own process, that loads ``pages.py``, deletes it and serves the
  pages on 127.0.0.1. The learner's test process never holds the HTML, so tests can only see what a browser shows.
* ``conftest.py``: maps ``shop.example.test`` to that server inside Chromium and provides the ``driver``
  (Selenium) and ``page`` (Playwright) fixtures, plus ``base_url``.

On the macOS development runner ``QA_PORTS`` names the only loopback ports the sandbox allows; in Docker the
container has its own loopback and any port works.
"""

HOST = "shop.example.test"
BASE_URL = f"http://{HOST}"

SERVE = '''import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.path.insert(0, os.getcwd())
import pages  # noqa: E402

PAGES = dict(pages.PAGES)
os.remove("pages.py")
os.remove(__file__)
TYPES = {".js": "text/javascript", ".css": "text/css", ".json": "application/json"}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0].split("#")[0]
        body = PAGES.get(path) or PAGES.get(path.rstrip("/") or "/")
        self.send_response(200 if body is not None else 404)
        ext = os.path.splitext(path)[1]
        self.send_header("Content-Type", TYPES.get(ext, "text/html") + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write((body if body is not None else "<!doctype html><h1>Page not found</h1>").encode())

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), Handler)
print(server.server_address[1], flush=True)
server.serve_forever()
'''

CONFTEST = '''import os
import subprocess
import sys
import tempfile

import pytest

HOST = "shop.example.test"
_PORTS = [int(p) for p in os.environ.get("QA_PORTS", "0,0,0").split(",")]


@pytest.fixture(scope="session")
def _site():
    server = subprocess.Popen([sys.executable, "-I", "serve.py", str(_PORTS[0])], stdout=subprocess.PIPE, text=True)
    port = int(server.stdout.readline())
    yield port
    server.kill()


def _chromium_args(port):
    return ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--no-first-run", "--disable-extensions",
            "--disable-crashpad-for-testing", "--disable-breakpad", "--use-mock-keychain", "--window-size=1280,900",
            f"--host-resolver-rules=MAP {HOST} 127.0.0.1:{port}, MAP * ~NOTFOUND"]


@pytest.fixture(scope="session")
def base_url():
    return "http://" + HOST


@pytest.fixture
def driver(_site):
    """A Selenium Chrome driver (headless). Open pages under http://shop.example.test."""
    from selenium import webdriver
    from selenium.webdriver.chrome.service import Service
    options = webdriver.ChromeOptions()
    shell = "headless-shell" in os.environ.get("QA_CHROME_BIN", "")
    for arg in _chromium_args(_site):
        options.add_argument(arg)
    if shell:  # Chrome Headless Shell (Docker): headless already, and it rejects a custom profile folder
        options.add_argument("--headless")
    else:  # full Chrome for Testing (macOS dev runner): new headless mode, profile kept in the run folder
        options.add_argument("--headless=new")
        options.add_argument("--user-data-dir=" + tempfile.mkdtemp(prefix="chrome-", dir=os.getcwd()))
    if _PORTS[2]:
        options.add_argument(f"--remote-debugging-port={_PORTS[2]}")
    options.add_experimental_option("useAutomationExtension", False)
    if os.environ.get("QA_CHROME_BIN"):
        options.binary_location = os.environ["QA_CHROME_BIN"]
    d = webdriver.Chrome(options=options, service=Service(os.environ.get("QA_CHROMEDRIVER"), port=_PORTS[1]))
    d.set_page_load_timeout(10)
    yield d
    d.quit()


@pytest.fixture(scope="session")
def _browser(_site):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(args=_chromium_args(_site))
        yield browser
        browser.close()


@pytest.fixture
def page(_browser):
    """A fresh Playwright page (new browser context per test). Open pages under http://shop.example.test."""
    context = _browser.new_context(viewport={"width": 1280, "height": 900})
    pg = context.new_page()
    pg.set_default_timeout(5000)
    yield pg
    context.close()
'''


def pages_module(pages: dict[str, str]) -> str:
    """``pages.py`` source for a site given as {path: body}."""
    return "PAGES = " + repr(pages) + "\n"


def run_files(pages_source: str, test_file: str, tests: str) -> dict[str, str]:
    return {"pages.py": pages_source, "serve.py": SERVE, "conftest.py": CONFTEST, test_file: tests}
