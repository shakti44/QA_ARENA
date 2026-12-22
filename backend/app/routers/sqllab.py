"""SQL Testing Lab: a messy shop database learners query in their browser, and data-quality tasks graded in the
sandbox against the practice copy and a hidden copy."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements
from ..auth import current_user
from ..db import get_session
from ..execution import ExecutionUnavailable
from ..lab.sql import data
from ..lab.sql.grade import grade
from ..lab.sql.tasks import BY_SLUG, TASKS, public
from ..models import Completion, User
from .challenges import _record_best, _throttle

router = APIRouter(prefix="/lab/sql", tags=["lab"])


@router.get("/info")
async def info():
    """The practice database (schema and rows) and the task list. The hidden copy is never sent."""
    return {"schema": data.SCHEMA, "practice_sql": data.practice(), "tasks": [public(t) for t in TASKS]}


@router.get("/tasks/mine")
async def mine(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    rows = await session.scalars(select(Completion).where(Completion.user_id == user.id, Completion.kind == "lab_task",
                                                          Completion.slug.like("sql:%")))
    best = {c.slug.removeprefix("sql:"): c.best_score for c in rows}
    return {"best": best, "why": {s: BY_SLUG[s].why for s, v in best.items() if v == 100 and s in BY_SLUG}}


class SubmitIn(BaseModel):
    sql: str = Field(min_length=1, max_length=20_000)


@router.post("/tasks/{slug}/submit")
async def submit(slug: str, body: SubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    task = BY_SLUG.get(slug)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such task")
    if not body.sql.strip():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Write some SQL first.")
    _throttle(user)
    try:
        result = await grade(task, body.sql)
    except ExecutionUnavailable as e:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(e)) from e
    xp, best = await _record_best(session, user, "lab_task", f"sql:{slug}", result["score"], task.xp)
    await session.flush()
    new = await achievements.check(session, user.id)
    await session.commit()
    return {**result, "xp_awarded": xp, "best_score": best, "new_achievements": new,
            "why": task.why if result["score"] == 100 else None}
