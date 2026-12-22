"""XP ledger, leaderboard categories, the daily challenge and streaks.

Every number here is computed from stored, server-scored work: `xp_events` (written when a challenge,
mission or lab task earns XP, or a daily challenge is solved) and the activity tables. Nothing is estimated.
"""
import hashlib
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import Date, cast, func, select, union_all
from sqlalchemy.ext.asyncio import AsyncSession

from .models import (Challenge, LessonProgress, ManualTestSubmission, Mission, QuestionAttempt, Submission, UserProfile,
                     XpEvent)

CATEGORIES = {
    "coding": "Coding for testers",
    "automation": "Test automation",
    "api": "API testing",
    "manual": "Manual testing",
    "mobile": "Mobile testing",
    "database": "Database testing",
}
DAILY_BONUS = 10
PERIODS = ("all", "month", "week")


def challenge_category(c: str) -> str:
    return {"coding": "coding", "classic": "coding", "api": "api", "appium": "mobile"}.get(c, "automation")  # pytest, selenium, playwright


async def category_for(session: AsyncSession, source: str, slug: str) -> str:
    if source in ("challenge", "daily"):
        c = await session.get(Challenge, slug)
        return challenge_category(c.category if c else "coding")
    if source == "mission":
        m = await session.get(Mission, slug)
        if m is not None and m.app == "shoplite-v2":
            return "api"
        if m is not None and m.app == "agree":
            return "database"
        return "mobile" if m is not None and m.app == "quickbite" else "manual"
    if slug.startswith("sql:"):
        return "database"
    return "mobile" if slug.startswith("mobile:") else "api"


async def grant(session: AsyncSession, user_id, amount: int, source: str, slug: str, category: str | None = None) -> None:
    if amount > 0:
        session.add(XpEvent(user_id=user_id, amount=amount, source=source, slug=slug,
                            category=category or await category_for(session, source, slug)))


# ───────────── daily challenge ─────────────

def today() -> date:
    return datetime.now(UTC).date()


async def daily_challenge(session: AsyncSession, day: date | None = None) -> Challenge | None:
    """The same executable challenge for everyone on a given UTC day, picked by hashing the date."""
    day = day or today()
    pool = list(await session.scalars(select(Challenge).where(Challenge.active, Challenge.executable).order_by(Challenge.slug)))
    if not pool:
        return None
    n = int(hashlib.sha256(f"qa-arena-daily:{day.isoformat()}".encode()).hexdigest(), 16)
    return pool[n % len(pool)]


async def daily_bonus(session: AsyncSession, user_id, slug: str, score: int) -> int:
    """+DAILY_BONUS XP the first time a learner fully solves today's challenge (on that day)."""
    if score != 100:
        return 0
    daily = await daily_challenge(session)
    if daily is None or daily.slug != slug:
        return 0
    key = today().isoformat()
    exists = await session.scalar(select(XpEvent.id).where(XpEvent.user_id == user_id, XpEvent.source == "daily", XpEvent.slug == key))
    if exists:
        return 0
    await grant(session, user_id, DAILY_BONUS, "daily", key, challenge_category(daily.category))
    return DAILY_BONUS


# ───────────── activity and streaks ─────────────

def _activity_query(user_id):
    """One row per scored action with its UTC day: graded submissions, mission submissions, answers, lessons, XP."""
    day = lambda col: cast(func.timezone("UTC", col), Date)  # noqa: E731
    return union_all(
        select(day(Submission.created_at).label("d")).where(Submission.user_id == user_id, Submission.mode == "submit"),
        select(day(ManualTestSubmission.created_at)).where(ManualTestSubmission.user_id == user_id),
        select(day(QuestionAttempt.created_at)).where(QuestionAttempt.user_id == user_id),
        select(day(LessonProgress.completed_at)).where(LessonProgress.user_id == user_id),
        select(day(XpEvent.created_at)).where(XpEvent.user_id == user_id, XpEvent.source == "lab_task"),
    ).subquery()


async def activity(session: AsyncSession, user_id, days: int = 365) -> dict[date, int]:
    q = _activity_query(user_id)
    since = today() - timedelta(days=days - 1)
    rows = await session.execute(select(q.c.d, func.count()).where(q.c.d >= since).group_by(q.c.d))
    return {d: n for d, n in rows}


def streaks(days: set[date], now: date | None = None) -> tuple[int, int]:
    """(current, longest). The current streak still counts if the learner was active yesterday but not yet today."""
    now = now or today()
    longest = run = 0
    prev = None
    for d in sorted(days):
        run = run + 1 if prev is not None and d - prev == timedelta(days=1) else 1
        longest = max(longest, run)
        prev = d
    current = 0
    d = now if now in days else now - timedelta(days=1)
    while d in days:
        current += 1
        d -= timedelta(days=1)
    return current, longest


async def all_active_days(session: AsyncSession, user_id) -> set[date]:
    q = _activity_query(user_id)
    return set(await session.scalars(select(q.c.d).distinct()))


# ───────────── leaderboards ─────────────

def period_start(period: str, now: datetime | None = None) -> datetime | None:
    now = now or datetime.now(UTC)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == "week":
        return midnight - timedelta(days=now.weekday())  # Monday 00:00 UTC
    if period == "month":
        return midnight.replace(day=1)
    return None


def _filters(period: str, category: str | None):
    f = []
    start = period_start(period)
    if start is not None:
        f.append(XpEvent.created_at >= start)
    if category:
        f.append(XpEvent.category == category)
    return f


async def leaderboard(session: AsyncSession, period: str = "all", category: str | None = None, limit: int = 50, me=None) -> dict:
    f = _filters(period, category)
    totals = (select(XpEvent.user_id, func.sum(XpEvent.amount).label("xp"), func.min(XpEvent.created_at).label("first"))
              .where(*f).group_by(XpEvent.user_id).subquery())
    ranked = select(totals.c.user_id, totals.c.xp, func.rank().over(order_by=totals.c.xp.desc()).label("rank"),
                    totals.c.first).subquery()
    rows = (await session.execute(
        select(ranked.c.rank, ranked.c.xp, UserProfile.username, UserProfile.display_name, UserProfile.is_public, ranked.c.user_id)
        .join(UserProfile, UserProfile.user_id == ranked.c.user_id)
        .order_by(ranked.c.rank, ranked.c.first, UserProfile.username).limit(limit))).all()
    participants = await session.scalar(select(func.count()).select_from(totals)) or 0

    def entry(r):
        public = r.is_public
        return {"rank": r.rank, "xp": int(r.xp), "username": r.username if public else None,
                "display_name": r.display_name if public else "Private learner", "is_me": me is not None and r.user_id == me.id}

    out = {"period": period, "category": category, "since": period_start(period), "participants": participants,
           "entries": [entry(r) for r in rows], "me": None}
    if me is not None:
        mine = await session.scalar(select(func.coalesce(func.sum(XpEvent.amount), 0)).where(XpEvent.user_id == me.id, *f)) or 0
        ahead = await session.scalar(select(func.count()).select_from(totals).where(totals.c.xp > mine)) or 0
        out["me"] = {"xp": int(mine), "rank": ahead + 1 if mine > 0 else None}
    return out


async def xp_total(session: AsyncSession, user_id) -> int:
    return int(await session.scalar(select(func.coalesce(func.sum(XpEvent.amount), 0)).where(XpEvent.user_id == user_id)) or 0)


async def global_rank(session: AsyncSession, user_id) -> int | None:
    mine = await xp_total(session, user_id)
    if mine == 0:
        return None
    totals = select(func.sum(XpEvent.amount).label("xp")).group_by(XpEvent.user_id).subquery()
    return (await session.scalar(select(func.count()).select_from(totals).where(totals.c.xp > mine)) or 0) + 1


async def xp_by_category(session: AsyncSession, user_id) -> dict[str, int]:
    rows = await session.execute(select(XpEvent.category, func.sum(XpEvent.amount)).where(XpEvent.user_id == user_id)
                                 .group_by(XpEvent.category))
    got = {c: int(x) for c, x in rows}
    return {c: got.get(c, 0) for c in CATEGORIES}


