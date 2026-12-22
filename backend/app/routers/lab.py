"""API Testing Lab: a private ShopLite per learner, a request builder backend, tasks and Requests automation."""
import json
import time
import uuid
from datetime import UTC, datetime
from typing import Literal
from urllib.parse import urlsplit

import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import current_user, optional_user
from ..db import get_session
from ..execution import ExecutionUnavailable
from ..lab import buggy_api, public_apis, workspaces
from ..lab.api_hunt import API_HUNT
from ..lab.web import core
from ..lab.web.missions import public as mission_public
from ..lab.automation import run_scratch
from ..lab.docs import INFO
from ..lab.practice_api import BASE_URL, REASONS, split_query
from ..lab.tasks import BY_SLUG, TASKS
from ..models import Completion, User
from .. import achievements
from .challenges import _record_best, _throttle
from .weblab import SubmitIn, mine_for, submit_mission

router = APIRouter(prefix="/lab/api", tags=["lab"])

MAX_BODY = 100_000
SENDS_PER_MINUTE = 120


def _key(user: User | None, workspace: str | None) -> str:
    if user is not None:
        return f"u:{user.id}"
    try:
        return f"a:{uuid.UUID(workspace or '')}"
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Missing X-Lab-Workspace header") from e


class HeaderIn(BaseModel):
    key: str = Field(max_length=200)
    value: str = Field(max_length=8000)


class SendIn(BaseModel):
    method: Literal["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]
    url: str = Field(max_length=4000)
    headers: list[HeaderIn] = Field(default_factory=list, max_length=50)
    body: str | None = Field(None, max_length=MAX_BODY)


class SendOut(BaseModel):
    status: int
    reason: str
    headers: dict[str, str]
    body: str
    json_body: object = None
    size: int
    time_ms: float
    sent_at: datetime


def _identity(ws, h: dict) -> str | None:
    auth = h.get("authorization", "")
    if auth.startswith("Bearer "):
        user = ws.api.tokens.get(auth[7:].strip())
        return f"bearer:{user}" if user else "bearer:invalid"
    if auth.startswith("Basic "):
        return "basic"
    return "apikey" if "x-api-key" in h else None


@router.get("/info")
async def info():
    return INFO


@router.post("/send", response_model=SendOut)
async def send(body: SendIn, user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    key = _key(user, x_lab_workspace)
    ws = workspaces.get(key)
    now = time.monotonic()
    while ws.recent and now - ws.recent[0] > 60:
        ws.recent.popleft()
    if len(ws.recent) >= SENDS_PER_MINUTE:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Slow down a little: at most 120 requests a minute.")
    ws.recent.append(now)

    url = body.url.strip()
    if url.startswith("/"):
        url = BASE_URL + url
    parts = urlsplit(url)
    headers = {h.key.strip(): h.value for h in body.headers if h.key.strip()}
    origin = f"{parts.scheme}://{parts.netloc}"
    if origin == buggy_api.BASE_URL:
        return _send_v2(ws, key, body.method, parts, headers, (body.body or "").encode())
    if origin != BASE_URL:
        return await _send_public(body.method, url, headers, (body.body or "").encode())
    lower = {k.lower(): v for k, v in headers.items()}
    raw = (body.body or "").encode()
    query = split_query(parts.query)

    with ws.lock:
        identity = _identity(ws, lower)
        started = time.perf_counter()
        code, out_headers, data = ws.api.handle(body.method, parts.path or "/", query, headers, raw)
        elapsed = (time.perf_counter() - started) * 1000
        try:
            request_json = json.loads(raw) if raw else None
        except ValueError:
            request_json = None
        response_json = json.loads(data) if data else None
        ws.log.append({"method": body.method, "path": (parts.path.rstrip("/") or "/"), "query": {k: v[-1] for k, v in query.items()},
                       "status": code, "auth": identity, "request": request_json, "response": response_json,
                       "time_ms": round(elapsed, 2), "at": datetime.now(UTC).isoformat()})
    if body.method == "HEAD":
        data = b""
    out_headers["Content-Length"] = str(len(data))
    return SendOut(status=code, reason=REASONS.get(code, ""), headers=out_headers, body=data.decode("utf-8", "replace"),
                   json_body=response_json if body.method != "HEAD" else None, size=len(data), time_ms=round(elapsed, 2), sent_at=datetime.now(UTC))


def _send_v2(ws, key: str, method: str, parts, headers: dict, raw: bytes) -> SendOut:
    """ShopLite v2, the bug-hunt API. Its requests aren't logged for the guided tasks (those are about v1)."""
    with ws.lock:
        if ws.v2 is None:
            ws.v2 = buggy_api.BuggyAPI(trip=lambda bug: core.for_key(key).trip(buggy_api.APP, bug))
        started = time.perf_counter()
        code, out_headers, data = ws.v2.handle(method, parts.path or "/", split_query(parts.query), headers, raw)
        elapsed = (time.perf_counter() - started) * 1000
    if method == "HEAD":
        data = b""
    out_headers["Content-Length"] = str(len(data))
    return SendOut(status=code, reason=REASONS.get(code, "Internal Server Error" if code == 500 else ""), headers=out_headers,
                   body=data.decode("utf-8", "replace"), json_body=json.loads(data) if data else None, size=len(data),
                   time_ms=round(elapsed, 2), sent_at=datetime.now(UTC))


async def _send_public(method: str, url: str, headers: dict, raw: bytes) -> SendOut:
    allowed = ", ".join(public_apis.PUBLIC_APIS)
    try:
        target = httpx.URL(url)
        code, reason, out_headers, data, elapsed = await public_apis.call(method, target, headers, raw)
    except (httpx.InvalidURL, ValueError) as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "That isn't a valid URL.") from e
    except public_apis.Refused as e:
        msg = (f"The lab calls the practice API at {BASE_URL} and these public APIs: {allowed}." if str(e) == "unlisted" else str(e))
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, msg) from e
    text = data.decode("utf-8", "replace")
    try:
        parsed = json.loads(text) if text and method != "HEAD" else None
    except ValueError:
        parsed = None
    return SendOut(status=code, reason=reason, headers=out_headers, body=text, json_body=parsed, size=len(data),
                   time_ms=round(elapsed, 2), sent_at=datetime.now(UTC))


@router.post("/reset", status_code=204)
async def reset(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    key = _key(user, x_lab_workspace)
    workspaces.reset(key)
    core.for_key(key).reset(buggy_api.APP)  # a fresh v2 also forgets the bugs found so far


class TaskOut(BaseModel):
    slug: str
    title: str
    level: str
    xp: int
    goal: str
    hint: str
    done: bool


@router.get("/tasks", response_model=list[TaskOut])
async def tasks(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None),
                session: AsyncSession = Depends(get_session)):
    done: set[str] = set()
    if user is not None:
        rows = await session.scalars(select(Completion.slug).where(Completion.user_id == user.id, Completion.kind == "lab_task"))
        done = set(rows)
    return [TaskOut(slug=t.slug, title=t.title, level=t.level, xp=t.xp, goal=t.goal, hint=t.hint, done=t.slug in done) for t in TASKS]


class CheckOut(BaseModel):
    passed: bool
    xp_awarded: int
    message: str


@router.post("/tasks/{slug}/check", response_model=CheckOut)
async def check_task(slug: str, user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None),
                     session: AsyncSession = Depends(get_session)):
    task = BY_SLUG.get(slug)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such task")
    ws = workspaces.get(_key(user, x_lab_workspace))
    with ws.lock:
        ok = task.check(ws)
    if not ok:
        return CheckOut(passed=False, xp_awarded=0, message="Not yet. Your recent requests don't show this. Check the hint and try again.")
    if user is None:
        return CheckOut(passed=True, xp_awarded=0, message="Done! Sign in to keep your progress and earn XP.")
    xp, _ = await _record_best(session, user, "lab_task", slug, 100, task.xp)
    await session.flush()
    await achievements.check(session, user.id)
    await session.commit()
    return CheckOut(passed=True, xp_awarded=xp, message="Done!" if xp else "Done (already completed before).")


class ScratchIn(BaseModel):
    code: str = Field(min_length=1, max_length=60_000)


@router.post("/automation/run")
async def automation_run(body: ScratchIn, user: User = Depends(current_user)):
    """Free-form pytest + requests against a fresh ShopLite, in the sandbox. Nothing is scored."""
    _throttle(user)
    try:
        return await run_scratch(body.code)
    except ExecutionUnavailable as e:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(e)) from e


# ── API bug hunt (ShopLite v2) ───────────────────────────────────────────────

@router.get("/missions/{slug}")
async def hunt(slug: str, user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    if slug != API_HUNT.slug:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    best = await session.get(Completion, (user.id, "mission", slug)) if user is not None else None
    return {**mission_public(API_HUNT, buggy_api.AREAS), "base_url": buggy_api.BASE_URL, "best_score": best.best_score if best else None}


@router.post("/missions/{slug}/submit")
async def submit_hunt(slug: str, body: SubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    if slug != API_HUNT.slug:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    return await submit_mission(API_HUNT, set(buggy_api.AREAS), body, user, session)


@router.get("/missions/{slug}/mine")
async def hunt_mine(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    if slug != API_HUNT.slug:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    return await mine_for(slug, user, session)
