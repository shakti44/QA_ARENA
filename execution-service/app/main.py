"""Execution service: runs untrusted code in a sandbox. Only the QA Arena backend calls it (shared token)."""
import hmac
import threading
from functools import lru_cache

from fastapi import Depends, FastAPI, Header, HTTPException, status

from .config import settings
from .models import Job, Result

app = FastAPI(title="QA Arena execution service", docs_url=None, redoc_url=None)
_slots = threading.BoundedSemaphore(settings().max_concurrent)


@lru_cache
def runner():
    if settings().exec_runner == "macos-sandbox":
        from .runners.macos import MacSandboxRunner
        return MacSandboxRunner()
    from .runners.docker import DockerRunner
    return DockerRunner()


def check_token(authorization: str = Header("")) -> None:
    token = settings().exec_token
    if not token or not hmac.compare_digest(authorization, f"Bearer {token}"):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "bad token")


@app.get("/health")
def health():
    try:
        r = runner()
    except RuntimeError as e:
        return {"ok": False, "runner": settings().exec_runner, "error": str(e)}
    return {"ok": True, "runner": r.name}


@app.post("/run", response_model=Result, dependencies=[Depends(check_token)])
def run(job: Job) -> Result:
    if not _slots.acquire(timeout=20):
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "busy, try again")
    try:
        return runner().run(job)
    except ValueError as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, str(e)) from e
    finally:
        _slots.release()
