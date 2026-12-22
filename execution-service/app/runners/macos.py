"""Local development runner: macOS sandbox-exec + resource limits. Not for production (use the Docker runner)."""
import functools
import json
import os
import shutil
import socket
import subprocess
import sys
from pathlib import Path

import psutil

from ..config import settings
from ..models import Job, Result
from .base import Step, kill_group, new_workdir, plan, run_steps, write_files

HERE = Path(__file__).resolve().parent.parent
PROFILE = HERE.parent / "sandbox" / "macos.sb"
BROWSER_PROFILE = HERE.parent / "sandbox" / "macos-browser.sb"
LAUNCH = HERE / "launch.py"


def _java_home() -> Path:
    if settings().exec_java_home:
        return Path(settings().exec_java_home).resolve()
    javac = shutil.which("javac")
    if not javac:
        raise RuntimeError("No JDK found; set EXEC_JAVA_HOME")
    return Path(javac).resolve().parent.parent


def _python_runtime() -> tuple[Path, Path]:
    venv = (HERE.parent / settings().exec_python_runtime).resolve()
    python = venv / "bin" / "python"
    if not python.exists():
        raise RuntimeError(f"No Python runtime at {venv}; see .env.example")
    base = Path(os.path.realpath(python)).parent.parent  # the interpreter's own install
    return python, base


@functools.cache
def _linked_libs(base: str) -> tuple[str, ...]:
    """Folders of the non-system libraries the interpreter's own modules link to (Homebrew's SQLite, OpenSSL, xz,
    zstd, mpdecimal…), so `import sqlite3` and friends load inside the sandbox. Read-only; found with otool."""
    otool = shutil.which("otool")
    dirs: set[str] = set()
    if otool:
        for so in Path(base).glob("**/lib-dynload/*.so"):
            out = subprocess.run([otool, "-L", str(so)], capture_output=True, text=True).stdout
            for line in out.splitlines()[1:]:
                lib = line.strip().split(" ")[0]
                if lib.startswith("/") and not lib.startswith(("/usr/lib", "/System")):
                    dirs |= {str(Path(lib).parent), str(Path(os.path.realpath(lib)).parent)}
    return tuple(sorted(dirs))


def _profile(path: Path, extra_reads: tuple[str, ...]) -> str:
    text = path.read_text()
    if extra_reads:
        text += "\n(allow file-read* " + " ".join(f'(subpath "{d}")' for d in extra_reads if '"' not in d) + ")\n"
    return text


def _free_ports(n: int) -> list[int]:
    socks = [socket.socket() for _ in range(n)]
    try:
        for s in socks:
            s.bind(("127.0.0.1", 0))
        return [s.getsockname()[1] for s in socks]
    finally:
        for s in socks:
            s.close()


def _browser_setup() -> tuple[dict, dict]:
    """Sandbox parameters and environment for a browser run (Playwright's Chromium, plus Chrome + chromedriver
    for Selenium). Fails clearly if this machine hasn't been set up for browser runs."""
    s = settings()
    paths = [Path(p).expanduser() for p in (s.exec_playwright_browsers, s.exec_chrome_bin, s.exec_chromedriver)]
    if not all(str(p) != "." and p.exists() for p in paths):
        raise ValueError("Browser runs aren't set up on this runner (EXEC_PLAYWRIGHT_BROWSERS, EXEC_CHROME_BIN, "
                         "EXEC_CHROMEDRIVER); see execution-service/README.md.")
    browsers, chrome, driver = (p.resolve() for p in paths)
    app = next((a for a in chrome.parents if a.suffix == ".app"), chrome.parent)
    ports = _free_ports(3)
    params = {"BROWSERS": browsers, "CHROME": app.parent, "DRIVERS": driver.parent,
              **{f"P{i + 1}": port for i, port in enumerate(ports)}}
    env = {"PLAYWRIGHT_BROWSERS_PATH": str(browsers), "QA_CHROME_BIN": str(chrome), "QA_CHROMEDRIVER": str(driver),
           "QA_PORTS": ",".join(map(str, ports))}
    return params, env


class MacSandboxRunner:
    name = "macos-sandbox"

    def __init__(self) -> None:
        if sys.platform != "darwin" or not shutil.which("sandbox-exec"):
            raise RuntimeError("macos-sandbox runner needs macOS with sandbox-exec")

    def run(self, job: Job) -> Result:
        work = new_workdir()
        write_files(work, job.files)
        if job.kind == "java":
            jh = _java_home()
            params = {"RUNTIME": jh, "RUNTIME2": jh}
            libs: tuple[str, ...] = ()
            steps = plan(job, python="", java_bin=str(jh / "bin"))
        else:
            python, base = _python_runtime()
            params = {"RUNTIME": base, "RUNTIME2": python.parent.parent.resolve()}
            libs = _linked_libs(str(base))
            steps = plan(job, python=str(python), java_bin="")
        browser = job.kind == "browser"
        extra_env: dict = {}
        if browser:
            more, extra_env = _browser_setup()
            params |= more
            extra_env["MAC_CHROMIUM_TMPDIR"] = str(work)  # Chromium on macOS ignores TMPDIR
        tree: dict[int, psutil.Process] = {}

        def tree_rss() -> int:
            """Memory of the whole process tree (the browser runs in helper processes), remembering every
            process seen so leftovers can be stopped afterwards."""
            root = psutil.Process(started[0])
            total = 0
            for p in [root, *root.children(recursive=True)]:
                tree.setdefault(p.pid, p)
                try:
                    total += p.memory_info().rss
                except psutil.Error:
                    pass
            return total

        started: list[int] = []

        def start(step: Step, fo, fe):
            lim = step.limits
            fsize = 8 << 20 if step.compile else (64 << 20 if browser else lim.output_kb * 1024 + 1)
            # RLIMIT_NPROC counts every process this user owns: 1 blocks new ones; browsers get 64 more
            nproc = len([p for p in psutil.process_iter(["uids"]) if p.info["uids"] and p.info["uids"].real == os.getuid()]) + 64 \
                if browser else 1
            limits = {
                "RLIMIT_CPU": (lim.cpu_s, lim.cpu_s + 1),
                "RLIMIT_FSIZE": (fsize, fsize),  # output size is also checked live by the supervisor
                "RLIMIT_NOFILE": (2048, 2048) if browser else (256, 256),
                "RLIMIT_CORE": (0, 0),
                "RLIMIT_NPROC": (nproc, nproc),
            }
            profile = _profile(BROWSER_PROFILE if browser else PROFILE, libs)
            sandbox = ["sandbox-exec", "-p", profile, "-D", f"WORK={work}",
                       *[x for k, v in params.items() for x in ("-D", f"{k}={v}")]]
            argv = [sys.executable, "-I", str(LAUNCH), json.dumps(limits), "--", shutil.which("sandbox-exec"), *sandbox[1:], *step.argv]
            env = {"PATH": "/usr/bin:/bin", "HOME": str(work), "TMPDIR": str(work), "LANG": "C.UTF-8",
                   "PYTHONDONTWRITEBYTECODE": "1", "PYTHONHASHSEED": "0", **extra_env}
            proc = subprocess.Popen(argv, cwd=work, env=env, stdin=subprocess.PIPE, stdout=fo, stderr=fe, close_fds=True)
            started[:] = [proc.pid]
            return proc, (tree_rss if browser else None)

        try:
            return run_steps(job, steps, start, self.name, work)
        finally:
            for p in tree.values():  # a browser helper that left the process group
                try:
                    if p.is_running():
                        kill_group(p.pid)
                        p.kill()
                except psutil.Error:
                    pass
