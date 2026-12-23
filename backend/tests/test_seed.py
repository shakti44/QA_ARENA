"""Re-seeding keeps the lesson table in step with the outline when lessons are split or renamed."""
from sqlalchemy import delete, select

from app.db import SessionLocal
from app.models import Lesson
from app.seed import seed


async def test_lessons_dropped_from_the_outline_are_unpublished():
    async with SessionLocal() as s:
        s.add(Lesson(track_slug="python-for-testers", slug="an-old-bundled-lesson", title="An old bundled lesson",
                     module_title="Old module", position=999, published=True))
        await s.commit()

    async with SessionLocal() as s:
        await seed(s)

    async with SessionLocal() as s:
        stale = await s.scalar(select(Lesson).where(Lesson.slug == "an-old-bundled-lesson"))
        assert stale is not None and stale.published is False        # kept for old progress rows, but hidden
        current = await s.scalar(select(Lesson).where(Lesson.track_slug == "python-for-testers",
                                                      Lesson.slug == "string-methods"))
        assert current is not None and current.published is True
        await s.execute(delete(Lesson).where(Lesson.slug == "an-old-bundled-lesson"))
        await s.commit()
