import os
import shutil
import signal
import tempfile
import threading
import time
from dataclasses import dataclass
from pathlib import Path

import psutil

from ..models import Job, Limits, Result

# EXEC_WORK_ROOT: when this service runs in a container and starts sibling containers through the host's Docker,
# set it to a folder mounted at the same path on the host and here, so `docker run -v` finds the files.
WORK_ROOT = Path(os.environ.get("EXEC_WORK_ROOT") or Path(tempfile.gettempdir()) / "qa-arena-exec").resolve()
COMPILE_LIMITS = Limits(wall_s=20, cpu_s=20, mem_mb=512, output_kb=64)


@dataclass
class Step:
    argv: list[str]
    limits: Limits
    compile: bool = False
    stdin: str = ""


def plan(job: Job, python: str, java_bin: str) -> list[Step]:
    """Commands for a job. `python` and `java_bin` are paths as seen by whatever runs the step."""
    if job.kind == "python":
        if not job.main.endswith(".py") or job.main not in job.files:
            raise ValueError("main must be one of the .py files")
        return [Step([python, "-I", "-X", "utf8", job.main], job.limits, stdin=job.stdin)]
    if job.kind in ("pytest", "browser"):
        return [Step([python, "-I", "-X", "utf8", "-m", "pytest", "-q", "-p", "no:cacheprovider", "--no-header",
                      "--tb=short", "-o", "console_output_style=classic", "."], job.limits, stdin=job.stdin)]
    sources = sorted(n for n in job.files if n.endswith(".java"))
    if not job.main.endswith(".java") or job.main not in job.files:
        raise ValueError("main must be one of the .java files")
    heap = max(32, job.limits.mem_mb - 128)
    return [
        Step([f"{java_bin}/javac", "-J-XX:-UsePerfData", "-J-Xmx384m", "-encoding", "UTF-8", "-d", ".", *sources],
             COMPILE_LIMITS, compile=True),
        Step([f"{java_bin}/java", "-XX:-UsePerfData", f"-Xmx{heap}m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1",
              "-Xss1m", "-Dfile.encoding=UTF-8", "-cp", ".", job.main.removesuffix(".java")], job.limits, stdin=job.stdin),
    ]


def new_workdir() -> Path:
    WORK_ROOT.mkdir(mode=0o700, exist_ok=True)
    return Path(tempfile.mkdtemp(prefix="run-", dir=WORK_ROOT)).resolve()


def write_files(work: Path, files: dict[str, str]) -> None:
    for name, body in files.items():
        (work / name).write_text(body, encoding="utf-8")


def read_capped(path: Path, kb: int) -> tuple[str, bool]:
    limit = kb * 1024
    with open(path, "rb") as f:
        data = f.read(limit + 1)
    over = len(data) > limit
    text = data[:limit].decode("utf-8", "replace")
    return (text + "\n… output cut off", True) if over else (text, False)


def supervise(proc: "psutil.Popen | subprocess.Popen", stdin: str, limits: Limits, rss_of=None,
              outputs: tuple[Path, ...] = ()) -> tuple[int | None, str | None, float]:
    """Waits for the step. Returns (exit code, reason it was stopped or None, seconds).
    Stops it early if it uses too much memory or writes more output than allowed (checked while it runs,
    so a program printing forever can't fill the disk before the time limit)."""
    cap = limits.output_kb * 1024 + 64 * 1024
    start = time.monotonic()
    reason: list[str] = []
    done = threading.Event()

    def watch():
        p = psutil.Process(proc.pid)
        while not done.wait(0.05):
            try:
                rss = rss_of() if rss_of else p.memory_info().rss
            except (psutil.Error, OSError):
                return
            if rss > limits.mem_mb * 1024 * 1024:
                reason.append("memory")
                kill_group(proc.pid)
                return
            try:
                if any(o.stat().st_size > cap for o in outputs):
                    reason.append("output_limit")
                    kill_group(proc.pid)
                    return
            except OSError:
                pass

    t = threading.Thread(target=watch, daemon=True)
    t.start()
    try:
        proc.communicate(stdin.encode() if stdin else None, timeout=limits.wall_s)
    except Exception:  # TimeoutExpired, or BrokenPipe if the program ignores stdin and exits
        if proc.poll() is None:
            reason.append("timeout")
            kill_group(proc.pid)
            proc.wait()
    finally:
        done.set()
    return proc.returncode, (reason[0] if reason else None), time.monotonic() - start


def kill_group(pid: int) -> None:
    try:
        os.killpg(pid, signal.SIGKILL)
    except (ProcessLookupError, PermissionError):
        pass


def status_for(code: int | None, stopped: str | None, compile_step: bool, output_over: bool) -> str:
    if stopped:
        return stopped
    if code == -signal.SIGXCPU:
        return "timeout"
    if code == -signal.SIGXFSZ or output_over:
        return "output_limit"
    if code != 0:
        return "compile_error" if compile_step else "error"
    return "ok"


def run_steps(job: Job, steps: list[Step], start_step, runner: str, work: Path) -> Result:
    out_dir = Path(tempfile.mkdtemp(prefix="out-", dir=WORK_ROOT))
    total = 0.0
    try:
        for i, step in enumerate(steps):
            so, se = out_dir / f"{i}.out", out_dir / f"{i}.err"
            with open(so, "wb") as fo, open(se, "wb") as fe:
                proc, rss_of = start_step(step, fo, fe)
                code, stopped, secs = supervise(proc, step.stdin, step.limits, rss_of, (so, se))
            total += secs
            stdout, over1 = read_capped(so, step.limits.output_kb)
            stderr, over2 = read_capped(se, step.limits.output_kb)
            status = status_for(code, stopped, step.compile, over1)
            if status != "ok" or i == len(steps) - 1:
                return Result(status=status, exit_code=code, stdout=stdout, stderr=stderr,
                              duration_ms=int(total * 1000), runner=runner)
        raise AssertionError("unreachable")
    finally:
        shutil.rmtree(out_dir, ignore_errors=True)
        shutil.rmtree(work, ignore_errors=True)
