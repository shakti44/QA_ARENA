"""Coding challenges: catalogue, run (visible examples) and submit (all cases, scored, XP)."""
import time
from collections import defaultdict, deque
from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import current_user
from .. import contests, achievements, scoring
from ..challenges import CATEGORIES
from ..challenges.grade import Outcome, grade_function, grade_pytest
from ..challenges.harness import java_signature, python_signature
from ..db import get_session
from ..execution import ExecutionUnavailable
from ..models import Challenge, ChallengeTestCase, Completion, ExecutionResult, Submission, User

router = APIRouter(tags=["challenges"])

RUNS_PER_MINUTE = 15
_recent: dict[str, deque] = defaultdict(deque)


def _throttle(user: User) -> None:
    q, now = _recent[str(user.id)], time.monotonic()
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= RUNS_PER_MINUTE:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "You're running code very quickly. Wait a few seconds and try again.")
    q.append(now)
    if len(_recent) > 10_000:  # forget idle users so the table can't grow without bound
        for k in [k for k, v in _recent.items() if not v or now - v[-1] > 60]:
            del _recent[k]


class ChallengeSummary(BaseModel):
    slug: str
    title: str
    category: str
    category_name: str
    difficulty: str
    kind: str
    summary: str
    languages: list[str]
    executable: bool
    xp: int


class Example(BaseModel):
    input: list
    expected: object
    note: str | None


class ChallengeDetail(ChallengeSummary):
    statement: str
    starter: dict[str, str]
    signatures: dict[str, str]
    examples: list[Example]
    hidden_cases: int
    not_executable_reason: str | None
    reference_solution: dict[str, str] | None
    module: str | None = None
    test_file: str | None = None


class CodeIn(BaseModel):
    language: Literal["python", "java"]
    code: str = Field(min_length=1, max_length=60_000)


class CaseOut(BaseModel):
    ordinal: int
    hidden: bool
    passed: bool
    status: str
    note: str | None = None
    input: list | None = None
    expected: object = None
    actual: object = None
    output: str | None = None
    error: str | None = None


class RunOut(BaseModel):
    mode: Literal["run", "submit"]
    status: str
    message: str | None
    passed: int
    total: int
    score: int
    duration_ms: int
    log: str
    cases: list[CaseOut]
    xp_awarded: int = 0
    best_score: int | None = None
    submission_id: int | None = None
    daily_bonus: int = 0
    new_achievements: list[dict] = []


def _summary(c: Challenge) -> dict:
    return dict(slug=c.slug, title=c.title, category=c.category, category_name=CATEGORIES.get(c.category, c.category),
                difficulty=c.difficulty, kind=c.kind, summary=c.summary, languages=c.languages, executable=c.executable, xp=c.xp)


async def _challenge(session: AsyncSession, slug: str) -> Challenge:
    c = await session.get(Challenge, slug)
    if c is None or not c.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Challenge not found")
    return c


async def _cases(session: AsyncSession, slug: str) -> list[ChallengeTestCase]:
    return list(await session.scalars(select(ChallengeTestCase).where(ChallengeTestCase.challenge_slug == slug).order_by(ChallengeTestCase.ordinal)))


@router.get("/challenges", response_model=list[ChallengeSummary])
async def list_challenges(session: AsyncSession = Depends(get_session)):
    rows = await session.scalars(select(Challenge).where(Challenge.active).order_by(Challenge.sort_order))
    return [_summary(c) for c in rows]


@router.get("/challenges/{slug}", response_model=ChallengeDetail)
async def get_challenge(slug: str, session: AsyncSession = Depends(get_session)):
    c = await _challenge(session, slug)
    cases = await _cases(session, slug)
    signatures, examples = {}, []
    if c.kind == "function":
        signatures = {"python": python_signature(c.spec), "java": java_signature(c.spec)}
        examples = [Example(input=k.input, expected=k.expected, note=k.note) for k in cases if not k.hidden]
    return ChallengeDetail(
        **_summary(c), statement=c.statement, starter=c.starter, signatures=signatures, examples=examples,
        hidden_cases=sum(k.hidden and k.kind != "reference" for k in cases), not_executable_reason=c.not_executable_reason,
        reference_solution=None if c.executable else c.reference_solution,
        module=None if c.spec.get("lab") == "browser" else c.spec.get("module"), test_file=c.spec.get("test_file"))


async def _grade(session: AsyncSession, c: Challenge, body: CodeIn, submit: bool) -> Outcome:
    if not c.executable:
        raise HTTPException(status.HTTP_409_CONFLICT, c.not_executable_reason or "This challenge can't be run yet.")
    if body.language not in c.languages:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, f"This challenge supports {', '.join(c.languages)}.")
    cases = await _cases(session, c.slug)
    try:
        if c.kind == "pytest":
            return await grade_pytest(c, cases, body.code, submit)
        return await grade_function(c, cases if submit else [k for k in cases if not k.hidden], body.language, body.code)
    except ExecutionUnavailable as e:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(e)) from e


def _out(mode: str, o: Outcome, **extra) -> RunOut:
    total = len(o.results)
    return RunOut(mode=mode, status=o.status, message=o.message, passed=o.passed, total=total, score=o.score if total else 0,
                  duration_ms=o.duration_ms, log=o.log, cases=[CaseOut(**{k: getattr(r, k) for k in CaseOut.model_fields}) for r in o.results], **extra)


@router.post("/challenges/{slug}/run", response_model=RunOut)
async def run(slug: str, body: CodeIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    c = await _challenge(session, slug)
    _throttle(user)
    o = await _grade(session, c, body, submit=False)
    session.add(Submission(user_id=user.id, challenge_slug=slug, language=body.language, mode="run", code=body.code,
                           status=o.status, passed=o.passed, total=len(o.results), score=o.score if o.results else 0, duration_ms=o.duration_ms))
    await session.commit()
    return _out("run", o)


@router.post("/challenges/{slug}/submit", response_model=RunOut)
async def submit(slug: str, body: CodeIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    c = await _challenge(session, slug)
    _throttle(user)
    o = await _grade(session, c, body, submit=True)
    score = o.score if o.results else 0
    sub = Submission(user_id=user.id, challenge_slug=slug, language=body.language, mode="submit", code=body.code,
                     status=o.status, passed=o.passed, total=len(o.results), score=score, duration_ms=o.duration_ms)
    sub.results = [ExecutionResult(test_case_id=r.test_case_id, ordinal=r.ordinal, hidden=r.hidden, passed=r.passed, status=r.status,
                                   actual=None if r.hidden else r.actual, output=None if r.hidden else (r.output or r.error)) for r in o.results]
    session.add(sub)
    xp, best = await _record_best(session, user, "challenge", slug, score, c.xp)
    sub.xp_awarded = xp
    bonus = await scoring.daily_bonus(session, user.id, slug, score)
    await session.flush()
    new = await achievements.check(session, user.id)
    await session.commit()
    return _out("submit", o, xp_awarded=xp, best_score=best, submission_id=sub.id, daily_bonus=bonus, new_achievements=new)


async def _record_best(session: AsyncSession, user: User, kind: str, slug: str, score: int, max_xp: int) -> tuple[int, int]:
    """Upsert the learner's best score. XP is paid only for the improvement, so repeats earn nothing."""
    await contests.record(session, user.id, kind, slug, score)
    current = await session.get(Completion, (user.id, kind, slug), with_for_update=True)
    earned = max_xp * score // 100
    if current is None:
        session.add(Completion(user_id=user.id, kind=kind, slug=slug, best_score=score, xp_earned=earned,
                               completed_at=datetime.now(UTC) if score == 100 else None))
        await scoring.grant(session, user.id, earned, kind, slug)
        await session.flush()
        return earned, score
    gained = max(0, earned - current.xp_earned)
    if score > current.best_score:
        current.best_score = score
        current.updated_at = datetime.now(UTC)
    current.xp_earned += gained
    if score == 100 and current.completed_at is None:
        current.completed_at = datetime.now(UTC)
    await scoring.grant(session, user.id, gained, kind, slug)
    return gained, current.best_score


class Attempt(BaseModel):
    id: int
    mode: str
    language: str
    status: str
    score: int
    passed: int
    total: int
    xp_awarded: int
    created_at: datetime
    code: str


class MyProgress(BaseModel):
    best_score: int | None
    xp_earned: int
    completed: bool
    attempts: list[Attempt]


@router.get("/challenges/{slug}/mine", response_model=MyProgress)
async def my_progress(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await _challenge(session, slug)
    best = await session.get(Completion, (user.id, "challenge", slug))
    subs = await session.scalars(select(Submission).where(Submission.user_id == user.id, Submission.challenge_slug == slug,
                                                          Submission.mode == "submit").order_by(Submission.created_at.desc()).limit(10))
    return MyProgress(best_score=best.best_score if best else None, xp_earned=best.xp_earned if best else 0,
                      completed=bool(best and best.completed_at), attempts=[Attempt.model_validate(s, from_attributes=True) for s in subs])


class CompletionOut(BaseModel):
    kind: str
    slug: str
    best_score: int
    xp_earned: int
    completed: bool


@router.get("/me/completions", response_model=list[CompletionOut])
async def my_completions(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    rows = await session.scalars(select(Completion).where(Completion.user_id == user.id))
    return [CompletionOut(kind=r.kind, slug=r.slug, best_score=r.best_score, xp_earned=r.xp_earned, completed=r.completed_at is not None) for r in rows]



class WriteupOut(BaseModel):
    approach: str
    time: str
    space: str
    # reference code by language ("python", "java"); for test-writing challenges, our model test suite
    code: dict[str, str]
    kind: Literal["solution", "tests"]
    # test-writing challenges: the bugs a strong suite should catch (shown only after a full solve)
    bugs: list[str] = []


@router.get("/challenges/{slug}/writeup", response_model=WriteupOut)
async def writeup(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Our approach and reference code, unlocked only once this learner has fully solved the challenge."""
    from ..challenges import BY_SLUG, FunctionChallenge, PytestChallenge
    from ..challenges.writeups import WRITEUPS
    await _challenge(session, slug)
    best = await session.get(Completion, (user.id, "challenge", slug))
    if not (best and best.completed_at):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Solve this challenge first to unlock its write-up")
    spec, text = BY_SLUG.get(slug), WRITEUPS.get(slug)
    if spec is None or text is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This challenge has no write-up yet")
    approach, time_cost, space_cost = text
    if isinstance(spec, FunctionChallenge):
        return WriteupOut(approach=approach, time=time_cost, space=space_cost, kind="solution",
                          code={"python": spec.solution_py, "java": spec.solution_java})
    if isinstance(spec, PytestChallenge):
        return WriteupOut(approach=approach, time=time_cost, space=space_cost, kind="tests",
                          code={"python": spec.model_tests}, bugs=[what for what, _ in spec.mutants])
    raise HTTPException(status.HTTP_404_NOT_FOUND, "This challenge has no write-up yet")
