"""Weekly contests: this week's problems, starting the timer, standings, and past contests."""
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements, contests
from ..auth import current_user, optional_user
from ..db import get_session
from ..models import Contest, ContestEntry, ContestScore, User

router = APIRouter(prefix="/contests", tags=["contests"])


async def _contest(session: AsyncSession, slug: str) -> Contest:
    if slug == "current":
        return await contests.current(session)
    c = await session.get(Contest, slug)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such contest")
    return c


def _public(c: Contest, entrants: int) -> dict:
    return {"slug": c.slug, "title": c.title, "starts_at": c.starts_at, "ends_at": c.ends_at, "duration_minutes": c.duration_minutes,
            "open": contests.is_open(c), "entrants": entrants, "max_points": sum(i["points"] for i in c.items),
            "items": [{k: i[k] for k in ("key", "title", "kind", "difficulty", "points", "href")} for i in c.items]}


async def _entrants(session: AsyncSession, slug: str) -> int:
    return await session.scalar(select(func.count()).select_from(ContestEntry).where(ContestEntry.contest_slug == slug)) or 0


@router.get("")
async def listing(session: AsyncSession = Depends(get_session)):
    """This week's contest plus the last eight finished ones with their winners."""
    cur = await contests.current(session)
    await session.commit()
    past = list(await session.scalars(select(Contest).where(Contest.ends_at <= contests.now()).order_by(Contest.starts_at.desc()).limit(8)))
    out = []
    for c in past:
        board = await contests.leaderboard(session, c.slug, limit=3)
        out.append({"slug": c.slug, "title": c.title, "starts_at": c.starts_at, "ends_at": c.ends_at,
                    "entrants": await _entrants(session, c.slug), "podium": board})
    return {"current": _public(cur, await _entrants(session, cur.slug)), "past": out}


@router.get("/{slug}")
async def detail(slug: str, user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    c = await _contest(session, slug)
    await session.commit()
    out = _public(c, await _entrants(session, c.slug))
    out["leaderboard"] = await contests.leaderboard(session, c.slug, me_id=user.id if user else None)
    out["me"] = await _mine(session, c, user) if user else None
    return out


async def _mine(session: AsyncSession, c: Contest, user: User) -> dict | None:
    e = await session.get(ContestEntry, (c.slug, user.id))
    if e is None:
        return None
    scores = {s.item_key: {"best_score": s.best_score, "points": s.points} for s in await session.scalars(
        select(ContestScore).where(ContestScore.contest_slug == c.slug, ContestScore.user_id == user.id))}
    return {"started_at": e.started_at, "ends_at": e.ends_at, "running": e.started_at <= contests.now() < e.ends_at,
            "points": e.points, "seconds": contests.seconds_used(e), "rank": await contests.rank_of(session, e), "scores": scores}


@router.post("/{slug}/enter")
async def enter(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Start the learner's timer. Once per contest, and only while it's open."""
    c = await _contest(session, slug)
    if not contests.is_open(c):
        raise HTTPException(status.HTTP_409_CONFLICT, "This contest has finished.")
    running = await session.scalar(select(ContestEntry).where(ContestEntry.user_id == user.id, ContestEntry.contest_slug != c.slug,
                                                              ContestEntry.ends_at > contests.now()))
    if running is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "You already have a contest running.")
    if await session.get(ContestEntry, (c.slug, user.id)) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "You've already started this contest. Each learner gets one run.")
    start = contests.now()
    session.add(ContestEntry(contest_slug=c.slug, user_id=user.id, started_at=start,
                             ends_at=min(start + timedelta(minutes=c.duration_minutes), c.ends_at), points=0))
    await session.commit()
    return await _mine(session, c, user)


@router.get("/{slug}/mine")
async def mine(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    c = await _contest(session, slug)
    await achievements.check(session, user.id)
    await session.commit()
    return await _mine(session, c, user)
