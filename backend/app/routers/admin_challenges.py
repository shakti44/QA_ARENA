"""Admin: every coding challenge (built-in and custom), its real results, and an editor for custom
function challenges whose expected outputs come from running the admin's reference solution in the sandbox."""
from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..challenges import ALL as BUILTIN
from ..challenges.catalog import CATEGORIES
from ..challenges.custom import check_definition, run_references, spec_of
from ..challenges.seed import default_java
from ..challenges.harness import java_signature, python_signature
from ..challenges.types import TYPES
from ..db import get_session
from ..execution import ExecutionUnavailable
from ..models import Challenge, ChallengeTestCase, Completion, Submission, User
from .admin import require_admin

router = APIRouter(prefix="/admin/challenges", tags=["admin"])
BUILTIN_SLUGS = {c.slug for c in BUILTIN}


class Param(BaseModel):
    name: str = Field(max_length=40)
    type: str = Field(max_length=30)


class CaseIn(BaseModel):
    args: list = Field(max_length=6)
    hidden: bool = True
    note: str = Field("", max_length=200)


class Draft(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9][a-z0-9-]{2,59}$")
    title: str = Field(min_length=3, max_length=160)
    difficulty: Literal["Beginner", "Intermediate", "Advanced", "Expert"]
    xp: int = Field(ge=0, le=200)
    summary: str = Field(min_length=10, max_length=400)
    statement: str = Field(min_length=20, max_length=20_000)
    function: str = Field(max_length=40)
    java_method: str = Field(max_length=40)
    params: list[Param] = Field(min_length=1, max_length=6)
    returns: str = Field(max_length=30)
    unordered: bool = False
    cases: list[CaseIn] = Field(min_length=2, max_length=40)
    solution_py: str = Field(min_length=10, max_length=20_000)
    solution_java: str = Field("", max_length=20_000)


async def _stats(session: AsyncSession) -> dict[str, dict]:
    rows = await session.execute(select(Submission.challenge_slug, func.count(), func.count(Submission.user_id.distinct()))
                                 .where(Submission.mode == "submit").group_by(Submission.challenge_slug))
    out = {s: {"submissions": n, "learners": u} for s, n, u in rows}
    solved = await session.execute(select(Completion.slug, func.count()).where(Completion.kind == "challenge", Completion.best_score == 100)
                                   .group_by(Completion.slug))
    for s, n in solved:
        out.setdefault(s, {})["solved"] = n
    return out


@router.get("")
async def list_all(_: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    stats = await _stats(session)
    rows = await session.scalars(select(Challenge).order_by(Challenge.origin, Challenge.sort_order, Challenge.title))
    return [{"slug": c.slug, "title": c.title, "category": CATEGORIES.get(c.category, c.category), "difficulty": c.difficulty,
             "kind": c.kind, "languages": c.languages, "executable": c.executable, "xp": c.xp, "origin": c.origin, "active": c.active,
             "updated_at": c.updated_at, **{"submissions": 0, "learners": 0, "solved": 0, **stats.get(c.slug, {})}} for c in rows]


@router.get("/types")
async def types(_: User = Depends(require_admin)):
    return {"types": list(TYPES)}


@router.get("/{slug}")
async def detail(slug: str, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    c = await session.get(Challenge, slug)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such challenge")
    cases = list(await session.scalars(select(ChallengeTestCase).where(ChallengeTestCase.challenge_slug == slug).order_by(ChallengeTestCase.ordinal)))
    base = {"slug": c.slug, "title": c.title, "difficulty": c.difficulty, "xp": c.xp, "summary": c.summary, "statement": c.statement,
            "origin": c.origin, "active": c.active, "kind": c.kind, "languages": c.languages, "category": CATEGORIES.get(c.category, c.category),
            "stats": {"submissions": 0, "learners": 0, "solved": 0, **(await _stats(session)).get(slug, {})}}
    if c.origin != "custom":
        return {**base, "editable": False, "case_count": len(cases), "hidden_count": sum(k.hidden for k in cases)}
    spec = c.spec
    return {**base, "editable": True, "function": spec["function"], "java_method": spec["java_method"], "params": spec["params"],
            "returns": spec["returns"], "unordered": spec.get("unordered", False),
            "cases": [{"args": k.input, "hidden": k.hidden, "note": k.note or "", "expected": k.expected} for k in cases],
            "solution_py": (c.author_solution or {}).get("python", ""), "solution_java": (c.author_solution or {}).get("java", "")}


async def _validate(d: Draft) -> tuple[dict, dict]:
    data = d.model_dump()
    data["params"] = [p.model_dump() for p in d.params]
    data["cases"] = [c.model_dump() for c in d.cases]
    problems = check_definition(data)
    if problems:
        return data, {"ok": False, "problems": problems, "cases": [], "java": None}
    try:
        return data, await run_references(data)
    except ExecutionUnavailable as e:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(e)) from e


@router.post("/preview")
async def preview(d: Draft, _: User = Depends(require_admin)):
    """Checks a draft and shows the expected output of every case, as computed by the reference solution."""
    _, result = await _validate(d)
    return result


def _starter(data: dict, java: bool) -> dict:
    spec = spec_of(data)
    out = {"python": f"{python_signature(spec)}\n    # Write your solution here\n    ...\n"}
    if java:
        jt = TYPES[data["returns"]][1]
        out["java"] = f"class Solution {{\n    {java_signature(spec)} {{\n        // Write your solution here\n        return {default_java(jt)};\n    }}\n}}\n"
    return out


async def _save(session: AsyncSession, c: Challenge, data: dict, result: dict, admin: User) -> None:
    java = bool(data["solution_java"].strip())
    c.title, c.difficulty, c.xp, c.summary, c.statement = data["title"], data["difficulty"], data["xp"], data["summary"], data["statement"]
    c.category, c.kind, c.languages = "coding", "function", ["python", "java"] if java else ["python"]
    c.starter, c.spec, c.executable, c.not_executable_reason, c.reference_solution = _starter(data, java), spec_of(data), True, None, None
    c.author_solution = {"python": data["solution_py"], **({"java": data["solution_java"]} if java else {})}
    c.updated_at = datetime.now(UTC)
    await session.execute(delete(ChallengeTestCase).where(ChallengeTestCase.challenge_slug == c.slug))
    await session.flush()
    for i, (case, out) in enumerate(zip(data["cases"], result["cases"])):
        session.add(ChallengeTestCase(challenge_slug=c.slug, ordinal=i, kind="io", hidden=case["hidden"], input=case["args"],
                                      expected=out["expected"], note=case["note"] or None))


@router.post("", status_code=status.HTTP_201_CREATED)
async def create(d: Draft, admin: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    if d.slug in BUILTIN_SLUGS or await session.get(Challenge, d.slug) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "A challenge with this slug already exists.")
    data, result = await _validate(d)
    if not result["ok"]:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, {"problems": result["problems"]})
    order = (await session.scalar(select(func.max(Challenge.sort_order)))) or 0
    c = Challenge(slug=d.slug, origin="custom", active=False, created_by=admin.id, sort_order=order + 1, source_type="original",
                  title="", category="coding", difficulty=d.difficulty, kind="function", languages=["python"], summary="", statement="",
                  starter={}, executable=True, xp=0)
    session.add(c)
    await session.flush()
    await _save(session, c, data, result, admin)
    await session.commit()
    return {"slug": c.slug, "active": c.active}


async def _custom(session: AsyncSession, slug: str) -> Challenge:
    c = await session.get(Challenge, slug)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such challenge")
    if c.origin != "custom":
        raise HTTPException(status.HTTP_409_CONFLICT, "Built-in challenges are defined in code; you can switch them on or off.")
    return c


@router.put("/{slug}")
async def update(slug: str, d: Draft, admin: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    c = await _custom(session, slug)
    if d.slug != slug:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "The slug can't be changed.")
    data, result = await _validate(d)
    if not result["ok"]:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, {"problems": result["problems"]})
    await _save(session, c, data, result, admin)
    await session.commit()
    return {"slug": c.slug, "active": c.active}


class ActiveIn(BaseModel):
    active: bool


@router.patch("/{slug}")
async def set_active(slug: str, body: ActiveIn, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    c = await session.get(Challenge, slug)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such challenge")
    c.active = body.active
    await session.commit()
    return {"slug": slug, "active": c.active}


@router.delete("/{slug}", status_code=status.HTTP_204_NO_CONTENT)
async def remove(slug: str, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    c = await _custom(session, slug)
    used = await session.scalar(select(func.count()).select_from(Submission).where(Submission.challenge_slug == slug))
    if used:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Learners have {used} submission(s) for this challenge. Switch it off instead.")
    await session.delete(c)
    await session.commit()
