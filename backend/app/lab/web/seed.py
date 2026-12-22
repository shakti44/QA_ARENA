"""Upserts Web Testing Lab missions (definitions live in missions.py)."""
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from ...models import Mission
from .missions import ALL, rubric


async def seed_missions(session: AsyncSession) -> int:
    for n, m in enumerate(ALL):
        row = {"slug": m.slug, "title": m.title, "technique": m.technique, "difficulty": m.difficulty, "summary": m.summary,
               "brief": m.brief, "requirements": m.requirements, "app": m.app, "rubric": {"kind": m.kind, **rubric(m)},
               "xp": m.xp, "sort_order": n, "active": True}
        stmt = insert(Mission).values(**row)
        await session.execute(stmt.on_conflict_do_update(index_elements=["slug"], set_={k: stmt.excluded[k] for k in row if k != "slug"}))
    return len(ALL)
