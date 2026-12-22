import uuid

import pytest
from sqlalchemy import select

from app.db import SessionLocal
from app.models import Question


@pytest.fixture
def user(auth):
    return auth(sub=str(uuid.uuid4()), email=f"u{uuid.uuid4().hex[:6]}@example.com")


async def a_question(category: str | None = None) -> Question:
    async with SessionLocal() as s:
        stmt = select(Question).where(Question.active).order_by(Question.id)
        if category:
            stmt = stmt.where(Question.category_slug == category)
        return (await s.scalars(stmt.limit(1))).one()


async def test_update_profile(client, user):
    r = await client.patch("/me", headers=user, json={"username": "priya_qa_" + uuid.uuid4().hex[:4], "headline": "SDET",
                                                       "experience": "3-5", "skills": ["Selenium", " Selenium", "API"]})
    assert r.status_code == 200, r.text
    assert r.json()["skills"] == ["Selenium", "API"] and r.json()["experience"] == "3-5"


async def test_username_rules(client, user, auth):
    assert (await client.patch("/me", headers=user, json={"username": "Bad Name"})).status_code == 422
    other = auth(sub=str(uuid.uuid4()), email="taken@example.com")
    name = (await client.get("/me", headers=other)).json()["username"]
    assert (await client.patch("/me", headers=user, json={"username": name})).status_code == 409


async def test_answer_is_scored_on_server(client, user):
    q = await a_question()
    wrong = (q.correct_option + 1) % len(q.options)
    r = await client.post(f"/me/answers/{q.id}", headers=user, json={"choice": wrong})
    assert r.json() == {"question_id": q.id, "choice": wrong, "correct": False, "correct_option": q.correct_option}
    r = await client.post(f"/me/answers/{q.id}", headers=user, json={"choice": q.correct_option, "mode": "quick"})
    assert r.json()["correct"] is True
    assert (await client.get("/me/state", headers=user)).json()["answers"] == {q.id: q.correct_option}
    assert (await client.delete(f"/me/answers/{q.id}", headers=user)).status_code == 204
    assert (await client.get("/me/state", headers=user)).json()["answers"] == {}


async def test_answer_validation(client, user):
    q = await a_question()
    assert (await client.post(f"/me/answers/{q.id}", headers=user, json={"choice": len(q.options)})).status_code == 422
    assert (await client.post("/me/answers/no-such-question", headers=user, json={"choice": 0})).status_code == 404


async def test_lessons_and_bookmarks(client, user):
    assert (await client.put("/me/lessons/python-for-testers/lists", headers=user)).status_code == 204
    assert (await client.put("/me/lessons/python-for-testers/lists", headers=user)).status_code == 204
    assert (await client.put("/me/lessons/python-for-testers/not-a-lesson", headers=user)).status_code == 404
    q = await a_question()
    assert (await client.put(f"/me/bookmarks/{q.id}", headers=user)).status_code == 204
    state = (await client.get("/me/state", headers=user)).json()
    assert state["completed"] == ["python-for-testers/lists"] and state["bookmarks"] == [q.id]
    await client.delete("/me/lessons/python-for-testers/lists", headers=user)
    await client.delete(f"/me/bookmarks/{q.id}", headers=user)
    assert (await client.get("/me/state", headers=user)).json() == {"completed": [], "answers": {}, "bookmarks": []}


async def test_sync_merges_device_progress(client, user):
    q = await a_question()
    r = await client.post("/me/sync", headers=user, json={
        "completed": ["manual-testing/what-software-testing-is-and-why-it-matters", "bogus/lesson"],
        "answers": {q.id: q.correct_option, "unknown-id": 0}, "bookmarks": [q.id, "unknown-id"]})
    assert r.status_code == 200
    assert r.json() == {"completed": ["manual-testing/what-software-testing-is-and-why-it-matters"],
                        "answers": {q.id: q.correct_option}, "bookmarks": [q.id]}
    # server state wins over a later device import
    wrong = (q.correct_option + 1) % len(q.options)
    r = await client.post("/me/sync", headers=user, json={"answers": {q.id: wrong}})
    assert r.json()["answers"] == {q.id: q.correct_option}


async def test_mock_interview_scored_on_server(client, user):
    async with SessionLocal() as s:
        qs = (await s.scalars(select(Question).where(Question.category_slug == "java-automation").limit(3))).all()
    answers = {qs[0].id: qs[0].correct_option, qs[1].id: qs[1].correct_option,
               qs[2].id: (qs[2].correct_option + 1) % len(qs[2].options)}
    r = await client.post("/me/mock-interviews", headers=user, json={"category": "java-automation", "answers": answers,
                                                                      "duration_seconds": 300})
    assert r.status_code == 201 and r.json()["total"] == 3 and r.json()["correct"] == 2
    wrong_cat = await client.post("/me/mock-interviews", headers=user, json={"category": "sql", "answers": answers,
                                                                              "duration_seconds": 1})
    assert wrong_cat.status_code == 422


async def test_public_profile(client, user):
    name = (await client.get("/me", headers=user)).json()["username"]
    q = await a_question("sql")
    await client.post(f"/me/answers/{q.id}", headers=user, json={"choice": q.correct_option})
    p = (await client.get(f"/profiles/{name}")).json()
    assert p["questions_answered"] == 1 and p["questions_correct"] == 1
    assert p["categories"][0]["category"] == "sql" and p["categories"][0]["total"] > 0
    assert "email" not in p
    await client.patch("/me", headers=user, json={"is_public": False})
    assert (await client.get(f"/profiles/{name}")).status_code == 404
