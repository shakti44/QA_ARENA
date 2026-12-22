"""Which lab missions an admin has switched off (the `missions.active` flag). Definitions stay in code."""
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Mission


async def inactive_missions(session: AsyncSession) -> set[str]:
    return set(await session.scalars(select(Mission.slug).where(Mission.active.is_(False))))


async def require_active(session: AsyncSession, slug: str) -> None:
    m = await session.get(Mission, slug)
    if m is not None and not m.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This mission isn't available right now.")
