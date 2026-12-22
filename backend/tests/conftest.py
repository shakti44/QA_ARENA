"""Tests run against a real PostgreSQL database (TEST_DATABASE_URL, default qa_arena_test), rebuilt per session
with the Alembic migrations and seeded with the exported content. Tokens are signed like Supabase's legacy HS256 ones."""
import os
import subprocess
import sys
import time
import uuid
from pathlib import Path

TEST_DB = os.environ.get("TEST_DATABASE_URL", "postgresql+asyncpg://localhost:5432/qa_arena_test")
SECRET = "test-secret-" + "x" * 32
EXEC_PORT = 8101
EXEC_TOKEN = "exec-test-" + uuid.uuid4().hex
os.environ.update(DATABASE_URL=TEST_DB, SUPABASE_JWT_SECRET=SECRET, SUPABASE_URL="",
                  EXEC_URL=f"http://127.0.0.1:{EXEC_PORT}", EXEC_TOKEN=EXEC_TOKEN)

import httpx  # noqa: E402
import jwt  # noqa: E402
import pytest  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.db import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="session", autouse=True)
async def database():
    async with engine.begin() as conn:
        await conn.execute(text("drop schema public cascade"))
        await conn.execute(text("create schema public"))
    subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=ROOT, check=True, env=os.environ.copy())
    async with SessionLocal() as s:
        await seed(s)
    yield
    await engine.dispose()


@pytest.fixture
async def client():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
        yield c


def make_token(sub: str | None = None, email: str = "priya@example.com", **extra) -> str:
    claims = {"sub": sub or str(uuid.uuid4()), "email": email, "aud": "authenticated", "role": "authenticated",
              "exp": int(time.time()) + 600, **extra}
    return jwt.encode(claims, SECRET, algorithm="HS256")


@pytest.fixture
def auth():
    def _auth(**kw) -> dict:
        return {"Authorization": f"Bearer {make_token(**kw)}"}
    return _auth


EXEC_DIR = ROOT.parent / "execution-service"


@pytest.fixture(scope="session")
def execution_service():
    """A real execution service for tests that run code: the macOS sandbox on a Mac, or Docker when
    EXEC_RUNNER=docker (CI on Linux, with the sandbox images built)."""
    uvicorn = EXEC_DIR / ".venv" / "bin" / "uvicorn"
    runner = os.environ.get("EXEC_RUNNER") or ("macos-sandbox" if sys.platform == "darwin" else "")
    if not runner or not uvicorn.exists():
        pytest.skip("execution service not set up (see execution-service/README.md)")
    env = {**os.environ, "EXEC_TOKEN": EXEC_TOKEN, "EXEC_RUNNER": runner, "EXEC_PYTHON_RUNTIME": ".runtime", "MAX_CONCURRENT": "4"}
    proc = subprocess.Popen([str(uvicorn), "app.main:app", "--port", str(EXEC_PORT), "--log-level", "warning"], cwd=EXEC_DIR, env=env)
    for _ in range(100):
        try:
            if httpx.get(f"http://127.0.0.1:{EXEC_PORT}/health", timeout=1).json().get("ok"):
                break
        except httpx.HTTPError:
            time.sleep(0.1)
    else:
        proc.kill()
        pytest.fail("execution service didn't start")
    yield
    proc.terminate()
    proc.wait()
