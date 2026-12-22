"""Production runner: one throwaway container per step, no network, read-only root, capped CPU/memory/processes."""
import shutil
import subprocess
import uuid

from ..config import settings
from ..models import Job, Result
from .base import Step, new_workdir, plan, run_steps, write_files


class DockerRunner:
    name = "docker"

    def __init__(self) -> None:
        if not shutil.which("docker"):
            raise RuntimeError("docker runner needs the docker CLI")

    def run(self, job: Job) -> Result:
        work = new_workdir()
        work.chmod(0o777)  # the container runs as an unprivileged user
        write_files(work, job.files)
        browser = job.kind == "browser"
        image = {"java": settings().exec_java_image, "browser": settings().exec_browser_image}.get(job.kind, settings().exec_python_image)
        steps = plan(job, python="python", java_bin="/opt/java/openjdk/bin")
        names: list[str] = []

        def start(step: Step, fo, fe):
            lim = step.limits
            name = f"qa-exec-{uuid.uuid4().hex[:12]}"
            names.append(name)
            argv = ["docker", "run", "--rm", "-i", "--name", name,
                    "--network", "none", "--read-only", "--tmpfs", "/tmp:rw,size=16m,noexec",
                    "--memory", f"{lim.mem_mb}m", "--memory-swap", f"{lim.mem_mb}m", "--cpus", "1",
                    "--pids-limit", "256" if browser else "64", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
                    "--user", "65534:65534", "--ulimit", f"cpu={lim.cpu_s}:{lim.cpu_s + 1}",
                    "--ulimit", f"fsize={(8 << 20) if step.compile or browser else lim.output_kb * 1024 + 1}",
                    "-e", "HOME=/work", "-e", "TMPDIR=/work", "-e", "PYTHONDONTWRITEBYTECODE=1",
                    "-v", f"{work}:/work:rw", "-w", "/work", image, *step.argv]
            proc = subprocess.Popen(argv, stdin=subprocess.PIPE, stdout=fo, stderr=fe, start_new_session=True)
            return proc, lambda: 0  # memory is enforced by the container's cgroup

        try:
            return run_steps(job, steps, start, self.name, work)
        finally:
            for n in names:  # a timed-out `docker run` client doesn't always stop its container
                subprocess.run(["docker", "rm", "-f", n], capture_output=True)
