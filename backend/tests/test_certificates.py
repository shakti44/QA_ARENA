"""Skill certificates: lessons first, then a timed 15-question assessment scored on the server; passing issues a
public certificate, failing starts a cooldown, late answers don't count, and answers never leave before submitting."""
import uuid
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import select, update

from app.db import SessionLocal
from app.models import CertificateAttempt, Lesson, Question

TRACK = "git"


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"cert{uuid.uuid4().hex[:6]}@example.com")


async def finish_lessons(client, headers, track=TRACK):
    async with SessionLocal() as s:
        slugs = (await s.scalars(select(Lesson.slug).where(Lesson.track_slug == track, Lesson.published))).all()
    for slug in slugs:
        assert (await client.put(f"/me/lessons/{track}/{slug}", headers=headers)).status_code == 204


async def answer_key(ids: list[str]) -> dict[str, int]:
    async with SessionLocal() as s:
        return dict((await s.execute(select(Question.id, Question.correct_option).where(Question.id.in_(ids)))).all())


async def test_every_track_has_enough_questions(client, learner):
    d = (await client.get("/me/certificates", headers=learner)).json()
    assert len(d["tracks"]) == 15 and all(t["available"] for t in d["tracks"]), [t["track"] for t in d["tracks"] if not t["available"]]
    assert d["rules"] == {"questions": 15, "minutes": 25, "pass_mark": 70, "cooldown_hours": 24}


async def test_lessons_come_first(client, learner):
    r = await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)
    assert r.status_code == 409 and "Finish every lesson" in r.json()["detail"]


async def test_pass_and_get_a_public_certificate(client, learner):
    await finish_lessons(client, learner)
    a = (await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)).json()
    assert len(a["questions"]) == 15 and len({q["id"] for q in a["questions"]}) == 15
    assert "correct_option" not in str(a) and "explanation" not in str(a)
    # starting again resumes the same attempt
    assert (await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)).json()["id"] == a["id"]
    key = await answer_key([q["id"] for q in a["questions"]])
    picks = {q: c for q, c in key.items()}
    wrong = list(picks)[:4]  # 11 of 15 right = 73%
    for q in wrong:
        picks[q] = (picks[q] + 1) % 2
    r = (await client.post(f"/me/certificates/attempts/{a['id']}/submit", headers=learner, json={"answers": picks})).json()
    assert r["correct"] == 11 and r["score"] == 73 and r["passed"] and r["certificate"]
    assert {x["id"] for x in r["results"] if not x["correct"]} == set(wrong)
    assert "correct_option" not in str(r)
    assert any(b["slug"] == "certified" for b in r["new_achievements"])
    pub = (await client.get(f"/certificates/{r['certificate'].lower()}")).json()  # codes are case-insensitive
    assert pub["track_title"] == "Git for Testers" and pub["score"] == 73 and pub["holder_name"]
    assert "user_id" not in pub and "email" not in str(pub)
    d = (await client.get("/me/certificates", headers=learner)).json()
    assert next(t for t in d["tracks"] if t["track"] == TRACK)["certificate"]["code"] == r["certificate"]
    assert (await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)).status_code == 409  # already held
    assert (await client.post(f"/me/certificates/attempts/{a['id']}/submit", headers=learner, json={"answers": {}})).status_code == 409


async def test_fail_cooldown_and_late_answers(client, learner, auth):
    await finish_lessons(client, learner)
    a = (await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)).json()
    other = auth(sub=str(uuid.uuid4()), email="someone@example.com")
    assert (await client.get(f"/me/certificates/attempts/{a['id']}", headers=other)).status_code == 404  # not yours
    key = await answer_key([q["id"] for q in a["questions"]])
    async with SessionLocal() as s:  # the clock ran out long ago
        await s.execute(update(CertificateAttempt).where(CertificateAttempt.id == a["id"]).values(deadline=datetime.now(UTC) - timedelta(minutes=5)))
        await s.commit()
    r = (await client.post(f"/me/certificates/attempts/{a['id']}/submit", headers=learner, json={"answers": key})).json()
    assert r["late"] and r["score"] == 0 and not r["passed"] and r["certificate"] is None
    r = await client.post(f"/me/certificates/{TRACK}/attempts", headers=learner)
    assert r.status_code == 409 and "24 hours" in r.json()["detail"]
    t = next(t for t in (await client.get("/me/certificates", headers=learner)).json()["tracks"] if t["track"] == TRACK)
    assert t["retry_at"] and t["last_score"] == 0


async def test_unknown_certificate(client):
    assert (await client.get("/certificates/NOPE")).status_code == 404
