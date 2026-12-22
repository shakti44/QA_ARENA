"""Upserts Web Testing Lab missions (definitions live in missions.py)."""
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from ...models import Mission
from ..api_hunt import API_HUNT
from ..capstone import CAPSTONE
from ..mobile.missions import LOCATOR_MISSIONS, QUICKBITE_HUNT
from .missions import ALL, rubric


def _mobile_rubric(m) -> dict:
    return {"targets": [{"key": t.key, "scene": t.scene, "label": t.label, "element": t.node_id, "nth": t.nth, "points": t.points}
                        for t in m.targets], "platform": m.platform}


async def seed_missions(session: AsyncSession) -> int:
    """Web, Mobile and API lab missions (bug hunts, test design, locator missions)."""
    everything = [*ALL, QUICKBITE_HUNT, *LOCATOR_MISSIONS.values(), API_HUNT, CAPSTONE]
    for n, m in enumerate(everything):
        detail = _mobile_rubric(m) if m.slug in LOCATOR_MISSIONS else {"plants": 6, "per_learner": True} if m is CAPSTONE else rubric(m)
        row = {"slug": m.slug, "title": m.title, "technique": m.technique, "difficulty": m.difficulty, "summary": m.summary,
               "brief": m.brief, "requirements": list(m.requirements), "app": m.app, "rubric": {"kind": m.kind, **detail},
               "xp": m.xp, "sort_order": n, "active": True}
        stmt = insert(Mission).values(**row)
        await session.execute(stmt.on_conflict_do_update(index_elements=["slug"], set_={k: stmt.excluded[k] for k in row if k not in ("slug", "active")}))
    return len(everything)
