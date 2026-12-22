"""Weekly contests: each ISO week (Monday 00:00 UTC to the next Monday) has five problems picked from the existing
pools: three coding challenges (one per level), a SQL lab task and an API lab task. A learner starts a personal
timer; every scored submission they make before it runs out counts towards the contest. Submissions are graded by the
normal routes, which report scores here through `_record_best`, so contests never grade anything themselves.

Ranking: points (difficulty-weighted, times the best score on each problem), then the least time from starting to
the last improvement.
"""
import random
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from .lab.sql.tasks import TASKS as SQL_TASKS
from .lab.tasks import TASKS as API_TASKS
from .models import Challenge, Contest, ContestEntry, ContestScore, UserProfile

DURATION_MINUTES = 90
POINTS = {"Beginner": 100, "Intermediate": 200, "Advanced": 300}
SQL_POINTS, API_POINTS = 200, 150


def week_start(day: date) -> date:
    return day - timedelta(days=day.weekday())


def slug_for(day: date) -> str:
    y, w, _ = day.isocalendar()
    return f"{y}-w{w:02d}"


def now() -> datetime:
    return datetime.now(UTC)


async def pick_items(session: AsyncSession, seed: str) -> list[dict]:
    rng = random.Random(seed)
    items = []
    pool = list(await session.scalars(select(Challenge).where(Challenge.active, Challenge.executable, Challenge.plan == "free",
                                                              Challenge.origin == "builtin").order_by(Challenge.slug)))
    for level in ("Beginner", "Intermediate", "Advanced"):
        options = [c for c in pool if c.difficulty == level]
        if options:
            c = rng.choice(options)
            items.append({"key": f"challenge:{c.slug}", "title": c.title, "kind": "Coding challenge", "difficulty": level,
                          "points": POINTS[level], "href": f"/challenges/{c.slug}"})
    sql = rng.choice([t for t in SQL_TASKS if t.level != "Beginner"])
    items.append({"key": f"lab_task:sql:{sql.slug}", "title": sql.title, "kind": "SQL Testing Lab", "difficulty": sql.level,
                  "points": SQL_POINTS, "href": f"/lab/sql?task={sql.slug}"})
    api = rng.choice([t for t in API_TASKS if t.level != "Beginner"])
    items.append({"key": f"lab_task:{api.slug}", "title": api.title, "kind": "API Testing Lab", "difficulty": api.level,
                  "points": API_POINTS, "href": "/lab/api"})
    return items


async def current(session: AsyncSession, at: datetime | None = None) -> Contest:
    """This week's contest, made the first time anyone asks for it."""
    at = at or now()
    start = week_start(at.date())
    slug = slug_for(start)
    c = await session.get(Contest, slug)
    if c is None:
        starts = datetime.combine(start, datetime.min.time(), UTC)
        row = {"slug": slug, "title": f"Weekly contest {start.isocalendar()[1]}, {start.year}", "starts_at": starts,
               "ends_at": starts + timedelta(days=7), "duration_minutes": DURATION_MINUTES, "items": await pick_items(session, slug)}
        await session.execute(insert(Contest).values(**row).on_conflict_do_nothing())
        await session.flush()
        c = await session.get(Contest, slug)
    return c


def is_open(c: Contest, at: datetime | None = None) -> bool:
    return c.starts_at <= (at or now()) < c.ends_at


async def record(session: AsyncSession, user_id, kind: str, slug: str, score: int) -> None:
    """Called for every scored submission: counts it if the learner's contest timer is running and it's a contest problem."""
    at = now()
    key = f"{kind}:{slug}"
    entry = await session.scalar(select(ContestEntry).join(Contest, Contest.slug == ContestEntry.contest_slug).where(
        ContestEntry.user_id == user_id, ContestEntry.started_at <= at, ContestEntry.ends_at > at).with_for_update(of=ContestEntry))
    if entry is None:
        return
    contest = await session.get(Contest, entry.contest_slug)
    item = next((i for i in contest.items if i["key"] == key), None)
    if item is None:
        return
    points = item["points"] * score // 100
    prev = await session.get(ContestScore, (entry.contest_slug, user_id, key))
    if prev is not None and prev.best_score >= score:
        return
    if prev is None:
        session.add(ContestScore(contest_slug=entry.contest_slug, user_id=user_id, item_key=key, best_score=score, points=points, scored_at=at))
        gained = points
    else:
        gained = points - prev.points
        prev.best_score, prev.points, prev.scored_at = score, points, at
    if gained > 0:
        entry.points += gained
        entry.last_improved_at = at
    await session.flush()


def seconds_used(e: ContestEntry) -> int | None:
    return int((e.last_improved_at - e.started_at).total_seconds()) if e.last_improved_at else None


async def leaderboard(session: AsyncSession, slug: str, me_id=None, limit: int = 50) -> list[dict]:
    used = func.extract("epoch", ContestEntry.last_improved_at - ContestEntry.started_at)
    rows = (await session.execute(
        select(ContestEntry, UserProfile.username, UserProfile.display_name, UserProfile.is_public)
        .join(UserProfile, UserProfile.user_id == ContestEntry.user_id)
        .where(ContestEntry.contest_slug == slug, ContestEntry.points > 0)
        .order_by(ContestEntry.points.desc(), used.asc(), ContestEntry.started_at.asc()).limit(limit))).all()
    return [{"rank": i + 1, "username": u if public else None, "display_name": d if public else "Private learner",
             "points": e.points, "seconds": seconds_used(e), "is_me": e.user_id == me_id} for i, (e, u, d, public) in enumerate(rows)]


async def rank_of(session: AsyncSession, e: ContestEntry) -> int | None:
    if e.points <= 0:
        return None
    s = seconds_used(e) or 0
    used = func.extract("epoch", ContestEntry.last_improved_at - ContestEntry.started_at)
    ahead = await session.scalar(select(func.count()).select_from(ContestEntry).where(
        ContestEntry.contest_slug == e.contest_slug, ContestEntry.points > 0,
        (ContestEntry.points > e.points) | ((ContestEntry.points == e.points) & (used < s))))
    return (ahead or 0) + 1
