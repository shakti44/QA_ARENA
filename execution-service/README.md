# Execution service

Runs learner code in a sandbox. Only the QA Arena backend calls it (shared bearer token, `EXEC_TOKEN`);
learner code never runs in the backend process. Expected answers never enter the sandbox: the backend
compares results itself.

## API

| | |
|---|---|
| `GET /health` | Which runner is active and whether it can start |
| `POST /run` | One job: `{"kind": "python" \| "pytest" \| "java", "files": {...}, "main": "...", "stdin": "...", "limits": {...}}` |

The caller can't choose the command: `kind` decides it. File names are checked (no paths), at most 10 files of
100 KB. Limits are capped: wall time 30 s, CPU 25 s, memory 512 MB, output 256 KB.

Result `status`: `ok`, `error` (non-zero exit), `compile_error`, `timeout`, `memory`, `output_limit`.

## Runners

**`docker` (production).** One throwaway container per step: `--network none`, read-only root filesystem,
`/tmp` as a small tmpfs, memory and swap capped, 1 CPU, at most 64 processes, all capabilities dropped,
`no-new-privileges`, an unprivileged user, and CPU-time and file-size ulimits. Build the images in `docker/`
and set `EXEC_PYTHON_IMAGE` / `EXEC_JAVA_IMAGE`. **Not yet tested:** Docker isn't installed on the
development Mac.

**`macos-sandbox` (local development only).** `sandbox-exec` with `sandbox/macos.sb`:
- **File access:** reads only system libraries, the language runtime and the run's own temporary folder,
  and writes only that folder. Your home folder is unreadable.
- **No network.**
- **Process limits:** process creation is blocked (`RLIMIT_NPROC` = 1), plus CPU-time, file-size and
  open-file limits.
- **Memory:** a watchdog stops runs that go over the memory limit.

It refuses to start anywhere but macOS. Tests: `tests/test_sandbox.py` (network, files, processes, infinite
loops, memory, output floods, Java).

## Run locally (Mac)

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
python3 -m venv .runtime && .runtime/bin/pip install pytest requests lxml   # the Python learners' code runs with
cp .env.example .env    # set EXEC_TOKEN (same as backend/.env) and EXEC_RUNNER=macos-sandbox
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8100
.venv/bin/pytest -q
```

Java uses the JDK found on `PATH` (or `EXEC_JAVA_HOME`).
