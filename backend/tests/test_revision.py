"""Smart revision: answered and bookmarked questions enter revision, reviews move cards between boxes, early right
answers don't, and the intervals match the browser copy for signed-out learners."""
import re
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from sqlalchemy import select, update

from app import revision
from app.db import SessionLocal
from app.models import Question, ReviewCard


@pytest.fixture
def user(auth):
    return auth(sub=str(uuid.uuid4()), email=f"rev{uuid.uuid4().hex[:6]}@example.com")


async def questions(n: int) -> list[Question]:
    async with SessionLocal() as s:
        return list((await s.scalars(select(Question).where(Question.active).order_by(Question.id).limit(n))).all())


def wrong(q: Question) -> int:
    return (q.correct_option + 1) % len(q.options)


def test_schedule():
    now = datetime(2026, 1, 1, tzinfo=timezone.utc)
    assert revision.first_seen(False, now) == (0, now)
    assert revision.first_seen(True, now) == (1, now + timedelta(days=1))
    assert revision.after_review(1, True, now) == (2, now + timedelta(days=3))
    assert revision.after_review(revision.MAX_BOX, True, now)[0] == revision.MAX_BOX
    assert revision.after_review(4, False, now) == (0, now)


def test_browser_copy_uses_the_same_intervals():
    ts = (Path(__file__).parents[2] / "frontend/src/lib/revision.ts").read_text()
    found = re.search(r"INTERVALS_DAYS = \[([^\]]+)\]", ts)
    assert found and tuple(int(x) for x in found.group(1).split(",")) == revision.INTERVALS_DAYS
    assert f"MASTERED_BOX = {revision.MASTERED_BOX}" in ts


async def test_answers_and_bookmarks_enter_revision(client, user):
    a, b, c = await questions(3)
    await client.post(f"/me/answers/{a.id}", headers=user, json={"choice": wrong(a)})
    await client.post(f"/me/answers/{b.id}", headers=user, json={"choice": b.correct_option})
    await client.put(f"/me/bookmarks/{c.id}", headers=user)
    d = (await client.get("/me/revision", headers=user)).json()
    assert d["total"] == 3 and d["due_count"] == 2 and set(d["due"]) == {a.id, c.id}
    assert d["boxes"][:2] == [2, 1] and d["upcoming"][1]["count"] == 1  # the right answer is back tomorrow
    # enrolling again doesn't duplicate or reset
    assert (await client.get("/me/revision", headers=user)).json()["total"] == 3


async def test_reviews_move_cards(client, user):
    (q,) = await questions(1)
    await client.post(f"/me/answers/{q.id}", headers=user, json={"choice": wrong(q)})
    await client.get("/me/revision", headers=user)
    r = (await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": q.correct_option})).json()
    assert r["correct"] and r["box"] == 1
    # answering again before it's due, and right, doesn't move it up
    r = (await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": q.correct_option})).json()
    assert r["box"] == 1
    # wrong always sends it back to the start
    r = (await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": wrong(q)})).json()
    assert not r["correct"] and r["box"] == 0 and r["correct_option"] == q.correct_option
    d = (await client.get("/me/revision", headers=user)).json()
    assert d["due"] == [q.id] and d["reviewed_today"] == 3
    # once it's due again, a right answer moves it up
    async with SessionLocal() as s:
        await s.execute(update(ReviewCard).where(ReviewCard.question_id == q.id).values(box=3, due_at=datetime.now(timezone.utc) - timedelta(hours=1)))
        await s.commit()
    r = (await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": q.correct_option})).json()
    assert r["box"] == 4


async def test_known_and_validation(client, user):
    (q,) = await questions(1)
    r = (await client.post(f"/me/revision/{q.id}/known", headers=user)).json()
    assert r["box"] == revision.MAX_BOX
    d = (await client.get("/me/revision", headers=user)).json()
    assert d["due_count"] == 0 and d["mastered"] == 1
    assert (await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": 9})).status_code == 422
    assert (await client.post("/me/revision/nope", headers=user, json={"choice": 0})).status_code == 404


async def test_reviews_count_as_activity_without_xp(client, user):
    (q,) = await questions(1)
    await client.post(f"/me/revision/{q.id}", headers=user, json={"choice": q.correct_option})
    s = (await client.get("/me/stats", headers=user)).json()
    assert s["xp"] == 0 and s["streak"]["current"] == 1
