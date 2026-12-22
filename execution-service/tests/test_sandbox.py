"""The sandbox must run ordinary code and stop everything else. Each case is a real run."""
import os

import pytest

HOME = os.path.expanduser("~")
DOCKER = os.environ.get("EXEC_RUNNER") == "docker"
# Outside the run's folder. On macOS /tmp is the host's; in a container it's a private tmpfs, so check / instead.
OUTSIDE = "/qa-escape" if DOCKER else "/tmp/qa-escape"


def test_needs_token(client):
    assert client.post("/run", json={"kind": "python", "files": {"main.py": "print(1)"}}).status_code == 401
    assert client.post("/run", json={"kind": "python", "files": {"main.py": "print(1)"}},
                       headers={"Authorization": "Bearer wrong"}).status_code == 401


def test_python_runs_with_stdin(run):
    r = run("python", {"main.py": "import sys\nprint(sum(int(x) for x in sys.stdin.read().split()))"}, stdin="1 2 3")
    assert r["status"] == "ok" and r["stdout"].strip() == "6"


def test_standard_library_modules_load(run):
    """sqlite3, decimal, lzma and hashlib link to native libraries; they must load inside the sandbox."""
    code = ("import sqlite3, decimal, lzma, hashlib\n"
            "print(sqlite3.connect(':memory:').execute('select 6*7').fetchone()[0], decimal.Decimal('1.1') + 1, "
            "len(lzma.compress(b'x')) > 0, hashlib.sha256(b'').hexdigest()[:4])\n")
    r = run("python", {"main.py": code})
    assert r["status"] == "ok", r["stderr"]
    assert r["stdout"].split() == ["42", "2.1", "True", "e3b0"]


def test_python_error_is_reported(run):
    r = run("python", {"main.py": "1/0"})
    assert r["status"] == "error" and "ZeroDivisionError" in r["stderr"]


def test_no_network(run):
    r = run("python", {"main.py": "import socket\nsocket.create_connection(('1.1.1.1', 80), timeout=3)"})
    assert r["status"] == "error" and ("PermissionError" in r["stderr"] or "OSError" in r["stderr"])


def test_cannot_read_home_or_write_outside(run):
    code = f"""
import os
for f in [lambda: open({HOME + '/.zshrc'!r}).read(), lambda: os.listdir({HOME!r}), lambda: open({OUTSIDE!r}, 'w')]:
    try:
        f(); print('ALLOWED')
    except OSError:
        print('blocked')
open('ok.txt', 'w').write('fine'); print(open('ok.txt').read())
"""
    r = run("python", {"main.py": code})
    assert r["stdout"].split() == ["blocked", "blocked", "blocked", "fine"], r
    assert not os.path.exists("/tmp/qa-escape")


@pytest.mark.skipif(DOCKER, reason="in Docker, child processes stay inside the container; see the process-cap test")
def test_cannot_start_processes(run):
    code = "import subprocess\ntry:\n    subprocess.run(['/bin/echo', 'hi'])\n    print('ALLOWED')\nexcept OSError:\n    print('blocked')"
    assert run("python", {"main.py": code})["stdout"].strip() == "blocked"
    assert run("python", {"main.py": "import os\nprint(os.system('echo hi') != 0)"})["stdout"].strip() == "True"


def test_infinite_loop_times_out(run):
    r = run("python", {"main.py": "while True: pass"}, wall_s=3, cpu_s=2)
    assert r["status"] == "timeout" and r["duration_ms"] < 4500


def test_sleeping_program_times_out(run):
    r = run("python", {"main.py": "import time\ntime.sleep(60)"}, wall_s=2)
    assert r["status"] == "timeout"


def test_memory_hog_is_stopped(run):
    r = run("python", {"main.py": "x = bytearray(600 * 1024 * 1024)\nprint('allocated')"}, mem_mb=128)
    assert r["status"] in ("memory", "error"), r  # killed by the watchdog, or MemoryError
    assert "allocated" not in r["stdout"]


def test_output_flood_is_capped(run):
    r = run("python", {"main.py": "while True: print('x' * 1000)"}, output_kb=8, wall_s=5)
    assert r["status"] == "output_limit" and len(r["stdout"]) < 9 * 1024


def test_pytest_kind(run):
    files = {"calc.py": "def add(a, b):\n    return a + b\n",
             "test_calc.py": "from calc import add\n\ndef test_add():\n    assert add(2, 2) == 4\n\ndef test_bad():\n    assert add(2, 2) == 5\n"}
    r = run("pytest", files)
    assert r["status"] == "error" and "1 failed, 1 passed" in r["stdout"]


def test_java_compile_and_run(run):
    main = 'public class Main { public static void main(String[] a) { java.util.Scanner s = new java.util.Scanner(System.in); System.out.println(s.nextInt() * 2); } }'
    r = run("java", {"Main.java": main}, main="Main.java", stdin="21")
    assert r["status"] == "ok" and r["stdout"].strip() == "42", r


def test_java_compile_error(run):
    r = run("java", {"Main.java": "public class Main { void x() { int y = } }"}, main="Main.java")
    assert r["status"] == "compile_error" and "error" in r["stderr"]


def test_java_cannot_start_processes_or_use_network(run):
    main = """public class Main { public static void main(String[] a) {
      try { new ProcessBuilder("ls").start(); System.out.println("ALLOWED"); } catch (Exception e) { System.out.println("blocked"); }
      try { new java.net.Socket("1.1.1.1", 80); System.out.println("ALLOWED"); } catch (Exception e) { System.out.println("blocked"); }
    } }"""
    out = run("java", {"Main.java": main}, main="Main.java")["stdout"].split()
    assert out[1] == "blocked"                       # never any network
    assert out[0] == ("ALLOWED" if DOCKER else "blocked")


@pytest.mark.skipif(not DOCKER, reason="the macOS sandbox blocks child processes outright")
def test_process_count_is_capped(run):
    """A fork bomb hits the container's process limit instead of the host's."""
    code = """import subprocess
procs, refused = [], 0
for _ in range(200):
    try:
        procs.append(subprocess.Popen(['sleep', '5']))
    except OSError:
        refused += 1
for p in procs:
    p.kill()
print('capped' if refused else 'uncapped', len(procs) < 100)"""
    assert run("python", {"main.py": code}, wall_s=20)["stdout"].split() == ["capped", "True"]


def test_bad_file_names_rejected(client):
    r = client.post("/run", json={"kind": "python", "files": {"../x.py": "print(1)"}}, headers={"Authorization": "Bearer test-token"})
    assert r.status_code == 422


# ---- browser runs (Selenium + Playwright + headless Chromium) -------------------------------------------------
def _browser_files():
    """The backend's real conftest and page server, so these tests cover what challenges actually run."""
    import importlib.util
    from pathlib import Path
    path = Path(__file__).resolve().parents[2] / "backend" / "app" / "challenges" / "browser.py"
    spec = importlib.util.spec_from_file_location("qa_browser_files", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _browser_ready():
    if DOCKER:
        return True
    from app.config import settings
    s = settings()
    return all(s.exec_playwright_browsers and os.path.exists(p) for p in (s.exec_playwright_browsers, s.exec_chrome_bin, s.exec_chromedriver))


browser = pytest.mark.skipif(not _browser_ready(), reason="browser runs aren't configured on this machine")
LIMITS = {"wall_s": 30, "cpu_s": 25, "mem_mb": 1024}
SITE = {"/login": "<!doctype html><title>Login</title><label>Email <input id=email></label>"
                  "<button data-test=go onclick=\"setTimeout(()=>document.getElementById('hi').hidden=false,300)\">Sign in</button>"
                  "<h2 id=hi hidden>Welcome back, Ada</h2>"}


@browser
def test_selenium_and_playwright_reach_the_practice_site(run):
    b = _browser_files()
    tests = """
from playwright.sync_api import expect
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


def test_selenium(driver, base_url):
    driver.get(base_url + "/login")
    driver.find_element(By.CSS_SELECTOR, "[data-test=go]").click()
    assert WebDriverWait(driver, 5).until(EC.visibility_of_element_located((By.ID, "hi"))).text == "Welcome back, Ada"


def test_playwright(page, base_url):
    page.goto(base_url + "/login")
    page.get_by_role("button", name="Sign in").click()
    expect(page.get_by_role("heading")).to_have_text("Welcome back, Ada")


def test_pages_file_is_gone_once_the_server_starts(page, base_url):
    page.goto(base_url + "/login")
    import pathlib
    assert not pathlib.Path("pages.py").exists() and not pathlib.Path("serve.py").exists()
"""
    r = run("browser", b.run_files(b.pages_module(SITE), "test_site.py", tests), main="test_site.py", **LIMITS)
    assert r["status"] == "ok", r["stdout"][-3000:] + r["stderr"][-2000:]
    assert "3 passed" in r["stdout"]


@browser
def test_browser_runs_stay_offline_and_contained(run):
    """The browser sandbox is looser than the plain one (Chromium needs processes), so check it still holds."""
    import socket
    listener = socket.socket()  # stands in for the API or database on this machine (the backlog accepts connects)
    listener.bind(("127.0.0.1", 0))
    listener.listen()
    port = listener.getsockname()[1]
    b = _browser_files()
    tests = f"""
import os, socket, urllib.request


def attempt(f):
    try:
        f()
        return "ALLOWED"
    except Exception:
        return "blocked"


def test_escapes(page, base_url):
    page.goto(base_url + "/login")
    results = {{
        "internet": attempt(lambda: urllib.request.urlopen("http://example.com", timeout=4)),
        "dns": attempt(lambda: socket.gethostbyname("example.com")),
        "browser_internet": attempt(lambda: page.goto("http://example.com", timeout=6000)),
        "host_service": attempt(lambda: socket.create_connection(("127.0.0.1", {port}), timeout=3)) if {not DOCKER} else "blocked",
        "home": attempt(lambda: os.listdir({HOME!r})),
        "write_outside": attempt(lambda: open({OUTSIDE!r}, "w").write("x")),
    }}
    print("RESULTS", results)
    assert set(results.values()) == {{"blocked"}}, results
"""
    try:
        r = run("browser", b.run_files(b.pages_module(SITE), "test_escape.py", tests), main="test_escape.py", **LIMITS)
    finally:
        listener.close()
    assert r["status"] == "ok", r["stdout"][-3000:] + r["stderr"][-1500:]
    assert not os.path.exists(OUTSIDE)


@browser
def test_browser_run_that_hangs_is_stopped(run):
    b = _browser_files()
    tests = "import time\n\ndef test_hang(page, base_url):\n    page.goto(base_url + '/login')\n    while True:\n        time.sleep(1)\n"
    r = run("browser", b.run_files(b.pages_module(SITE), "test_hang.py", tests), main="test_hang.py",
            wall_s=12, cpu_s=10, mem_mb=1024)
    assert r["status"] == "timeout"
