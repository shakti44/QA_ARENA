"""Web Testing Lab: serves the sample apps (per-learner state) and scores bug hunts and test-design missions."""
import uuid
from typing import Literal
from urllib.parse import parse_qs

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import current_user, optional_user
from ..config import Settings, get_settings
from ..db import get_session
from ..lab.availability import inactive_missions, require_active
from ..lab.web import core
from ..lab import capstone
from ..lab.web.missions import APPS, BY_SLUG, MAX_REPORTS, MAX_ROWS, BugHunt, public, score_design, score_hunt
from ..models import BugReport, Completion, ManualTestSubmission, User
from .. import achievements
from .challenges import _record_best

SERVED = {**APPS, capstone.APP: capstone}  # sample apps served in frames: the web lab apps and the capstone store

router = APIRouter(prefix="/lab/web", tags=["lab"])


def _key(user: User | None, workspace: str | None) -> str:
    if user is not None:
        return f"u:{user.id}"
    try:
        return f"a:{uuid.UUID(workspace or '')}"
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Missing X-Lab-Workspace header") from e


# ── missions catalogue ───────────────────────────────────────────────────────

@router.get("/missions")
async def missions(user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    best: dict[str, int] = {}
    if user is not None:
        rows = await session.execute(select(Completion.slug, Completion.best_score).where(Completion.user_id == user.id, Completion.kind == "mission"))
        best = dict(rows.all())
    off = await inactive_missions(session)
    return [{**{k: v for k, v in public(m).items() if k in ("slug", "title", "kind", "app", "difficulty", "summary", "technique", "xp", "bug_count")},
             "best_score": best.get(m.slug)} for m in BY_SLUG.values() if m.slug not in off]


@router.get("/missions/{slug}")
async def mission(slug: str, session: AsyncSession = Depends(get_session)):
    m = BY_SLUG.get(slug)
    if m is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    await require_active(session, slug)
    return public(m)


class Session(BaseModel):
    token: str
    base: str


@router.post("/session", response_model=Session)
async def session_(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    """The token that addresses this learner's copies of the sample apps (used in iframe URLs)."""
    ws = core.for_key(_key(user, x_lab_workspace))
    return Session(token=ws.token, base=f"/lab/web/apps/{ws.token}")


# ── the sample apps ──────────────────────────────────────────────────────────

def _frame_headers(settings: Settings) -> dict[str, str]:
    ancestors = " ".join(settings.cors_origins) or "'none'"
    return {
        "Content-Security-Policy": f"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; "
                                   f"frame-ancestors {ancestors}; base-uri 'none'",
        "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
    }


@router.post("/apps/{token}/{app}/reset", status_code=204)
async def reset_app(token: str, app: str):
    ws = core.for_token(token)
    if ws is None or app not in SERVED:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown app session")
    with ws.lock:
        ws.reset(app)


@router.api_route("/apps/{token}/{app}/{path:path}", methods=["GET", "POST"], response_class=HTMLResponse, include_in_schema=False)
async def serve_app(token: str, app: str, path: str, request: Request, settings: Settings = Depends(get_settings)):
    ws = core.for_token(token)
    module = SERVED.get(app)
    headers = _frame_headers(settings)
    if ws is None or module is None:
        return HTMLResponse("<!DOCTYPE html><title>Session expired</title><p style='font-family:system-ui;padding:24px'>"
                            "This practice session has expired. Reload the lab page to start a new one.</p>", 404, headers=headers)
    form: dict[str, str] = {}
    if request.method == "POST":
        data = await request.form()
        form = {k: str(v)[:2000] for k, v in data.items() if isinstance(v, str)}
    query = parse_qs(request.url.query, keep_blank_values=True)
    base = f"/lab/web/apps/{token}/{app}"
    with ws.lock:
        state = ws.apps.setdefault(app, module.State())
        page = module.handle(ws, state, request.method, "/" + path.strip("/") if path.strip("/") else "/", form, query, base)
    if page.location is not None:
        return RedirectResponse(base + page.location, status_code=303, headers=headers)
    return HTMLResponse(page.body, page.status, headers=headers)


# ── submissions ──────────────────────────────────────────────────────────────

class ReportIn(BaseModel):
    title: str = Field(max_length=200)
    area: str = Field(max_length=60)
    category: Literal["Functional", "Validation", "Calculation", "Content", "Security"]
    steps: str = Field(max_length=4000)
    expected: str = Field(max_length=2000)
    actual: str = Field(max_length=2000)
    severity: Literal["Low", "Medium", "High", "Critical"]
    priority: Literal["P1", "P2", "P3", "P4"]


class RowIn(BaseModel):
    value: str = Field(max_length=200)
    expected: Literal["accept", "reject"]


class SubmitIn(BaseModel):
    reports: list[ReportIn] = Field(default_factory=list, max_length=MAX_REPORTS)
    rows: list[RowIn] = Field(default_factory=list, max_length=MAX_ROWS)


@router.post("/missions/{slug}/submit")
async def submit(slug: str, body: SubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    m = BY_SLUG.get(slug)
    if m is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    return await submit_mission(m, set(APPS[m.app].AREAS) if isinstance(m, BugHunt) else set(), body, user, session)


async def submit_mission(m, areas: set[str], body: SubmitIn, user: User, session: AsyncSession) -> dict:
    """Scores and stores a bug hunt or test-design submission (shared with the Mobile Testing Lab)."""
    slug = m.slug
    await require_active(session, slug)
    if isinstance(m, BugHunt):
        if not body.reports:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Add at least one bug report before submitting.")
        if any(r.area not in areas for r in body.reports):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Every report needs a page of this app.")
        ws = core.for_key(f"u:{user.id}")
        with ws.lock:
            triggered = set(ws.triggered)
        reports = [r.model_dump() for r in body.reports]
        result = score_hunt(m, reports, triggered)
        sub = ManualTestSubmission(user_id=user.id, mission_slug=slug, test_cases=[], score=result["score"],
                                   breakdown={k: v for k, v in result.items() if k != "reports"})
        keys = {b.title: b.key for b in m.bugs}
        for r, res in zip(reports, result["reports"]):
            sub.bug_reports.append(BugReport(title=r["title"], steps=r["steps"], expected=r["expected"], actual=r["actual"],
                                             severity=r["severity"], priority=r["priority"], area=r["area"], category=r["category"],
                                             matched_bug=keys.get(res["bug"]) if res["matched"] else None, quality=res["quality"]))
    else:
        if not body.rows:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Add at least one test value before submitting.")
        rows = [r.model_dump() for r in body.rows]
        result = score_design(m, rows)
        sub = ManualTestSubmission(user_id=user.id, mission_slug=slug, test_cases=rows, score=result["score"],
                                   breakdown={k: v for k, v in result.items() if k != "rows"})
    session.add(sub)
    xp, best = await _record_best(session, user, "mission", slug, result["score"], m.xp)
    await session.flush()
    new = await achievements.check(session, user.id)
    sub.xp_awarded = xp
    await session.commit()
    return {**result, "xp_awarded": xp, "best_score": best, "submission_id": sub.id, "new_achievements": new}


@router.get("/missions/{slug}/mine")
async def mine(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    if slug not in BY_SLUG:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    return await mine_for(slug, user, session)


async def mine_for(slug: str, user: User, session: AsyncSession) -> dict:
    subs = (await session.scalars(select(ManualTestSubmission).where(ManualTestSubmission.user_id == user.id, ManualTestSubmission.mission_slug == slug)
                                  .order_by(ManualTestSubmission.created_at.desc()).limit(10))).all()
    best = await session.get(Completion, (user.id, "mission", slug))
    return {"best_score": best.best_score if best else None,
            "attempts": [{"id": s.id, "score": s.score, "xp_awarded": s.xp_awarded, "created_at": s.created_at, "breakdown": s.breakdown} for s in subs]}

