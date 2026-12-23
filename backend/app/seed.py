"""Upsert the content catalogue from app/content/content.json (see frontend/scripts/export-content.mjs).

Run: .venv/bin/python -m app.seed
Questions no longer in the export are marked inactive (never deleted: attempts reference them).
"""
import asyncio
import json
from pathlib import Path

from sqlalchemy import update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from .achievements import seed_achievements
from .challenges.seed import seed_challenges
from .lab.web.seed import seed_missions
from .db import SessionLocal
from .models import Category, Lesson, Question, Track

CONTENT = Path(__file__).parent / "content" / "content.json"


async def seed(session: AsyncSession, path: Path = CONTENT) -> dict[str, int]:
    data = json.loads(path.read_text())

    for t in data["tracks"]:
        values = dict(slug=t["slug"], title=t["title"], stage=t["stage"], level=t["level"], position=t["position"])
        await session.execute(insert(Track).values(**values).on_conflict_do_update(index_elements=["slug"], set_=values))
        for pos, l in enumerate(t["lessons"]):
            lv = dict(track_slug=t["slug"], slug=l["slug"], title=l["title"], module_title=l["module"], position=pos, published=l["written"])
            await session.execute(insert(Lesson).values(**lv).on_conflict_do_update(
                constraint="uq_lessons_track_slug", set_={k: lv[k] for k in ("title", "module_title", "position", "published")}))
        # Lessons dropped from the outline (e.g. split into smaller lessons) stay in the table so old
        # progress rows remain valid, but they're unpublished so track totals and certificates ignore them.
        await session.execute(update(Lesson).where(
            Lesson.track_slug == t["slug"], Lesson.slug.not_in([l["slug"] for l in t["lessons"]])).values(published=False))

    for c in data["categories"]:
        values = dict(slug=c["slug"], name=c["name"], blurb=c["blurb"], icon=c["icon"], position=c["position"])
        await session.execute(insert(Category).values(**values).on_conflict_do_update(index_elements=["slug"], set_=values))

    ids = []
    for q in data["questions"]:
        track, _, lesson = (q["learn"] or "").partition("/")
        values = dict(
            id=q["id"], category_slug=q["category"], topic=q["topic"], difficulty=q["difficulty"], prompt=q["prompt"],
            code=q["code"], options=q["options"], correct_option=q["answer"], explanation=q["explanation"],
            learn_track=track or None, learn_lesson=lesson or None, active=True,
        )
        await session.execute(insert(Question).values(**values).on_conflict_do_update(index_elements=["id"], set_=values))
        ids.append(q["id"])
    # Only our own bundled questions are managed here; questions published from the admin area are left alone.
    await session.execute(update(Question).where(Question.id.not_in(ids), Question.source_type == "original").values(active=False))
    challenges = await seed_challenges(session)
    missions = await seed_missions(session)
    achievements = await seed_achievements(session)
    await session.commit()
    return {"challenges": challenges, "missions": missions, "achievements": achievements, "tracks": len(data["tracks"]), "lessons": sum(len(t["lessons"]) for t in data["tracks"]),
            "categories": len(data["categories"]), "questions": len(ids)}


async def main() -> None:
    async with SessionLocal() as session:
        print("Seeded:", await seed(session))


if __name__ == "__main__":
    asyncio.run(main())
