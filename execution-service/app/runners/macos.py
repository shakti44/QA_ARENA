"""Local development runner: macOS sandbox-exec + resource limits. Not for production (use the Docker runner)."""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

from ..config import settings
from ..models import Job, Result
from .base import Step, new_workdir, plan, run_steps, write_files

HERE = Path(__file__).resolve().parent.parent
PROFILE = HERE.parent / "sandbox" / "macos.sb"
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
            steps = plan(job, python="", java_bin=str(jh / "bin"))
        else:
            python, base = _python_runtime()
            params = {"RUNTIME": base, "RUNTIME2": python.parent.parent.resolve()}
            steps = plan(job, python=str(python), java_bin="")

        def start(step: Step, fo, fe):
            lim = step.limits
            limits = {
                "RLIMIT_CPU": (lim.cpu_s, lim.cpu_s + 1),
                "RLIMIT_FSIZE": (lim.output_kb * 1024 + 1, lim.output_kb * 1024 + 1) if not step.compile else (8 << 20, 8 << 20),
                "RLIMIT_NOFILE": (256, 256),
                "RLIMIT_CORE": (0, 0),
                "RLIMIT_NPROC": (1, 1),  # no new processes at all; threads are fine
            }
            sandbox = ["sandbox-exec", "-f", str(PROFILE), "-D", f"WORK={work}",
                       *[x for k, v in params.items() for x in ("-D", f"{k}={v}")]]
            argv = [sys.executable, "-I", str(LAUNCH), json.dumps(limits), "--", shutil.which("sandbox-exec"), *sandbox[1:], *step.argv]
            env = {"PATH": "/usr/bin:/bin", "HOME": str(work), "TMPDIR": str(work), "LANG": "C.UTF-8",
                   "PYTHONDONTWRITEBYTECODE": "1", "PYTHONHASHSEED": "0"}
            proc = subprocess.Popen(argv, cwd=work, env=env, stdin=subprocess.PIPE, stdout=fo, stderr=fe, close_fds=True)
            return proc, None

        return run_steps(job, steps, start, self.name, work)
