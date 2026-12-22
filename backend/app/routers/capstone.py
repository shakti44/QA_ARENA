"""Capstone: one shop seen as store pages, a JSON API and a database. Learners find where one layer disagrees."""
import time
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements
from ..auth import current_user, optional_user
from ..db import get_session
from ..lab import capstone
from ..lab.availability import require_active
from ..lab.web import core
from ..models import Completion, ManualTestSubmission, User
from .challenges import _record_best
from .weblab import _key, mine_for

router = APIRouter(prefix="/lab/capstone", tags=["lab"])
C = capstone.CAPSTONE


def _state(ws) -> capstone.State:
    with ws.lock:
        return ws.apps.setdefault(capstone.APP, capstone.State())


@router.get("")
async def mission(user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    await require_active(session, C.slug)
    best = await session.get(Completion, (user.id, "mission", C.slug)) if user is not None else None
    return {"slug": C.slug, "title": C.title, "difficulty": C.difficulty, "xp": C.xp, "technique": C.technique,
            "summary": C.summary, "brief": C.brief, "requirements": list(C.requirements), "planted": len(capstone.plants(0)),
            "fields": capstone.FIELDS, "layers": list(capstone.LAYERS), "max_findings": capstone.MAX_FINDINGS,
            "best_score": best.best_score if best else None}


@router.post("/session")
async def session_(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    """This learner's shop: the store's frame URL. The API and database below read the same copy."""
    ws = core.for_key(_key(user, x_lab_workspace))
    _state(ws)
    return {"base": f"/lab/web/apps/{ws.token}", "app": capstone.APP, "token": ws.token}


@router.get("/api/{path:path}")
async def api(path: str, user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    """The shop's JSON API, as a response envelope (status, body, time) like the API lab's send."""
    state = _state(core.for_key(_key(user, x_lab_workspace)))
    started = time.perf_counter()
    code, body = capstone.api(state.seed, path)
    return {"status": code, "body": body, "time_ms": round((time.perf_counter() - started) * 1000, 2)}


@router.get("/db")
async def database(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    """The shop's database as SQL, to load into the in-browser SQLite."""
    state = _state(core.for_key(_key(user, x_lab_workspace)))
    return {"sql": capstone.database_sql(state.seed)}


@router.post("/reset", status_code=204)
async def reset(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    ws = core.for_key(_key(user, x_lab_workspace))
    with ws.lock:
        ws.apps[capstone.APP] = capstone.State()


class FindingIn(BaseModel):
    record: Literal["product", "order"]
    id: int = Field(ge=0, le=1_000_000)
    field: Literal["name", "price", "stock", "status", "total"]
    layer: Literal["ui", "api", "db"]


class SubmitIn(BaseModel):
    findings: list[FindingIn] = Field(min_length=1, max_length=capstone.MAX_FINDINGS)


@router.post("/submit")
async def submit(body: SubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await require_active(session, C.slug)
    if any(f.field not in capstone.FIELDS[f.record] for f in body.findings):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Products have name, price and stock; orders have status and total.")
    ws = core.for_key(f"u:{user.id}")
    with ws.lock:
        state = ws.apps.get(capstone.APP)
    if state is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Open the capstone first: your shop is made when you start it.")
    findings = [f.model_dump() for f in body.findings]
    result = capstone.score(state.seed, findings)
    sub = ManualTestSubmission(user_id=user.id, mission_slug=C.slug, test_cases=findings, score=result["score"],
                               breakdown={k: v for k, v in result.items() if k != "findings"})
    session.add(sub)
    xp, best = await _record_best(session, user, "mission", C.slug, result["score"], C.xp)
    await session.flush()
    sub.xp_awarded = xp
    new = await achievements.check(session, user.id)
    await session.commit()
    return {**result, "xp_awarded": xp, "best_score": best, "new_achievements": new}


@router.get("/mine")
async def mine(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await mine_for(C.slug, user, session)
