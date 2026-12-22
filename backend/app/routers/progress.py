"""Leaderboards, the daily challenge, personal stats and achievements (Phase 6). All from stored scored work."""
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements, scoring
from ..auth import current_user, optional_user
from ..challenges import CATEGORIES as CHALLENGE_CATEGORIES
from ..db import get_session
from ..lab.mobile.missions import APPIUM_TASKS
from ..lab.sql.tasks import TASKS as SQL_TASKS
from ..lab.tasks import TASKS as API_TASKS
from ..models import Certificate, Challenge, Completion, Mission, Track, User, UserProfile, XpEvent

router = APIRouter(tags=["progress"])
Period = Literal["all", "month", "week"]


@router.get("/leaderboard")
async def leaderboard(period: Period = "all", category: str | None = Query(None), limit: int = Query(50, ge=1, le=100),
                      user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    if category is not None and category not in scoring.CATEGORIES:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, f"Category must be one of {', '.join(scoring.CATEGORIES)}")
    out = await scoring.leaderboard(session, period, category, limit, user)
    out["categories"] = scoring.CATEGORIES
    return out


@router.get("/daily")
async def daily(user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    c = await scoring.daily_challenge(session)
    key = scoring.today().isoformat()
    if c is None:
        return {"date": key, "challenge": None}
    solvers = await session.scalar(select(func.count()).select_from(XpEvent).where(XpEvent.source == "daily", XpEvent.slug == key)) or 0
    mine = None
    if user is not None:
        mine = bool(await session.scalar(select(XpEvent.id).where(XpEvent.user_id == user.id, XpEvent.source == "daily", XpEvent.slug == key)))
    return {"date": key, "bonus": scoring.DAILY_BONUS, "solvers": solvers, "solved_by_me": mine,
            "challenge": {"slug": c.slug, "title": c.title, "difficulty": c.difficulty, "xp": c.xp, "summary": c.summary,
                          "category": CHALLENGE_CATEGORIES.get(c.category, c.category), "languages": c.languages}}


async def _titles(session: AsyncSession, events) -> dict[tuple[str, str], str]:
    ch = {s for src, s in events if src == "challenge"}
    ms = {s for src, s in events if src == "mission"}
    titles = {}
    if ch:
        titles |= {("challenge", s): t for s, t in await session.execute(select(Challenge.slug, Challenge.title).where(Challenge.slug.in_(ch)))}
    if ms:
        titles |= {("mission", s): t for s, t in await session.execute(select(Mission.slug, Mission.title).where(Mission.slug.in_(ms)))}
    titles |= {("lab_task", t.slug): t.title for t in API_TASKS}
    titles |= {("lab_task", f"mobile:{t.slug}"): t.title for t in APPIUM_TASKS}
    titles |= {("lab_task", f"sql:{t.slug}"): t.title for t in SQL_TASKS}
    return titles


def _heatmap(days: dict[date, int], n: int = 365) -> list[dict]:
    start = scoring.today() - timedelta(days=n - 1)
    return [{"date": (start + timedelta(days=i)).isoformat(), "count": days.get(start + timedelta(days=i), 0)} for i in range(n)]


async def _summary(session: AsyncSession, user_id) -> dict:
    act = await scoring.activity(session, user_id)
    current, longest = scoring.streaks(await scoring.all_active_days(session, user_id))
    m = await achievements.metrics(session, user_id)
    cats = await scoring.xp_by_category(session, user_id)
    return {
        "xp": sum(cats.values()), "rank": await scoring.global_rank(session, user_id),
        "streak": {"current": current, "longest": longest},
        "categories": [{"slug": k, "name": scoring.CATEGORIES[k], "xp": v} for k, v in cats.items()],
        "counts": {k: m[k] for k in ("challenges_solved", "bugs_found", "missions_perfect", "lessons", "correct_answers", "mocks", "daily_solved")}
                  | {"lab_tasks": m["api_tasks"] + m["appium_tasks"] + m["sql_tasks"]},
        "activity": _heatmap(act),
    }


@router.get("/me/stats")
async def my_stats(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    out = await _summary(session, user.id)
    # XP per ISO week for the last 12 weeks (Monday start, UTC)
    monday = scoring.period_start("week")
    start = monday - timedelta(weeks=11)
    week = func.date_trunc("week", func.timezone("UTC", XpEvent.created_at))
    rows = dict((await session.execute(select(week, func.sum(XpEvent.amount)).where(XpEvent.user_id == user.id, XpEvent.created_at >= start)
                                       .group_by(week))).all())
    by_week = {k.date(): int(v) for k, v in rows.items()}
    out["weekly_xp"] = [{"week": (start + timedelta(weeks=i)).date().isoformat(), "xp": by_week.get((start + timedelta(weeks=i)).date(), 0)}
                        for i in range(12)]
    events = (await session.execute(select(XpEvent).where(XpEvent.user_id == user.id).order_by(XpEvent.created_at.desc()).limit(15))).scalars().all()
    titles = await _titles(session, [(e.source, e.slug) for e in events])
    out["recent"] = [{"amount": e.amount, "source": e.source, "slug": e.slug, "category": e.category, "created_at": e.created_at,
                      "title": "Daily challenge bonus" if e.source == "daily" else titles.get((e.source, e.slug), e.slug)} for e in events]
    out["new_achievements"] = await achievements.check(session, user.id)
    await session.commit()
    return out


@router.get("/me/achievements")
async def my_achievements(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    out = await achievements.listing(session, user.id)
    await session.commit()
    return out


@router.get("/profiles/{username}/progress")
async def public_progress(username: str, session: AsyncSession = Depends(get_session)):
    """The scored side of a public profile: XP, rank, streak, skill areas, activity, badges, solved challenges."""
    p = await session.scalar(select(UserProfile).where(func.lower(UserProfile.username) == username.lower()))
    if p is None or not p.is_public:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile not found")
    out = await _summary(session, p.user_id)
    badges = await achievements.listing(session, p.user_id, with_progress=False)
    out["achievements"] = [b for b in badges if b["earned_at"]]
    out["achievements_total"] = len(badges)
    solved = (await session.execute(select(Challenge.slug, Challenge.title, Challenge.difficulty, Completion.completed_at)
                                    .join(Completion, (Completion.slug == Challenge.slug) & (Completion.kind == "challenge"))
                                    .where(Completion.user_id == p.user_id, Completion.best_score == 100)
                                    .order_by(Completion.completed_at.desc()).limit(20))).all()
    out["solved"] = [{"slug": s, "title": t, "difficulty": d, "completed_at": at} for s, t, d, at in solved]
    certs = (await session.execute(select(Certificate.code, Track.title, Certificate.score, Certificate.issued_at)
                                   .join(Track, Track.slug == Certificate.track_slug).where(Certificate.user_id == p.user_id)
                                   .order_by(Certificate.issued_at.desc()))).all()
    out["certificates"] = [{"code": c, "title": t, "score": sc, "issued_at": at} for c, t, sc, at in certs]
    return out
