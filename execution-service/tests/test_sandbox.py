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
