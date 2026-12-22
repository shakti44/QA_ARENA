"""Weekly contests: one stored set of problems per week, a personal timer, scores only from submissions inside it,
ranking by points then time, and private learners stay private on the board."""
import uuid
from datetime import UTC, date, datetime, timedelta

import pytest
from sqlalchemy import delete, update

from app import contests
from app.db import SessionLocal
from app.lab.sql.tasks import BY_SLUG as SQL
from app.models import Contest, ContestEntry


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"con{uuid.uuid4().hex[:6]}@example.com")


@pytest.fixture(autouse=True)
async def fresh_week():
    """Start each test with no entries in this week's contest (other tests' learners would crowd the board)."""
    async with SessionLocal() as s:
        await s.execute(delete(Contest).where(Contest.slug == contests.slug_for(contests.week_start(datetime.now(UTC).date()))))
        await s.commit()


def test_week_slug():
    assert contests.week_start(date(2026, 12, 24)) == date(2026, 12, 21)
    assert contests.slug_for(date(2026, 12, 21)) == "2026-w52"
    assert contests.slug_for(date(2027, 1, 1)) == "2026-w53"


async def test_this_weeks_contest_is_stable(client):
    a = (await client.get("/contests/current")).json()
    b = (await client.get("/contests")).json()["current"]
    assert a["slug"] == b["slug"] and a["items"] == b["items"] and a["open"]
    kinds = [i["kind"] for i in a["items"]]
    assert kinds == ["Coding challenge"] * 3 + ["SQL Testing Lab", "API Testing Lab"]
    assert [i["difficulty"] for i in a["items"][:3]] == ["Beginner", "Intermediate", "Advanced"]
    assert a["max_points"] == 100 + 200 + 300 + 200 + 150
    assert "reference" not in str(a)


async def sql_item(client) -> tuple[str, str]:
    c = (await client.get("/contests/current")).json()
    key = next(i["key"] for i in c["items"] if i["kind"] == "SQL Testing Lab")
    return c["slug"], key.removeprefix("lab_task:sql:")


@pytest.mark.usefixtures("execution_service")
async def test_only_submissions_inside_the_timer_count(client, learner):
    slug, task = await sql_item(client)
    # before entering: solving it doesn't count for the contest
    r = await client.post(f"/lab/sql/tasks/{task}/submit", headers=learner, json={"sql": SQL[task].reference})
    assert r.status_code == 200 and r.json()["score"] == 100, r.text
    me = (await client.post(f"/contests/{slug}/enter", headers=learner)).json()
    assert me["points"] == 0 and me["running"]
    assert (await client.post(f"/contests/{slug}/enter", headers=learner)).status_code == 409  # one run each
    # inside the timer: the same correct answer counts (no extra XP, but contest points)
    r = await client.post(f"/lab/sql/tasks/{task}/submit", headers=learner, json={"sql": SQL[task].reference})
    assert r.json()["xp_awarded"] == 0
    me = (await client.get(f"/contests/{slug}/mine", headers=learner)).json()
    assert me["points"] == 200 and me["scores"][f"lab_task:sql:{task}"]["best_score"] == 100 and me["rank"] == 1
    d = (await client.get(f"/contests/{slug}", headers=learner)).json()
    assert d["leaderboard"][0]["is_me"] and d["leaderboard"][0]["points"] == 200 and d["entrants"] == 1
    # after the timer: nothing more counts
    async with SessionLocal() as s:
        await s.execute(update(ContestEntry).where(ContestEntry.contest_slug == slug).values(
            ends_at=datetime.now(UTC) - timedelta(seconds=1), points=50))
        await s.commit()
    await client.post(f"/lab/sql/tasks/{task}/submit", headers=learner, json={"sql": SQL[task].reference})
    assert (await client.get(f"/contests/{slug}/mine", headers=learner)).json()["points"] == 50


async def test_ranking_and_privacy(client, auth):
    c = (await client.get("/contests/current")).json()
    key = c["items"][0]["key"]
    kind, slug = key.split(":", 1)
    users = [auth(sub=str(uuid.uuid4()), email=f"r{i}{uuid.uuid4().hex[:4]}@example.com") for i in range(3)]
    ids = []
    for h in users:
        ids.append((await client.get("/me", headers=h)).json())
        await client.post(f"/contests/{c['slug']}/enter", headers=h)
    await client.patch("/me", headers=users[2], json={"is_public": False})
    async with SessionLocal() as s:
        entries = (await s.execute(ContestEntry.__table__.select().where(ContestEntry.contest_slug == c["slug"]))).all()
        by_user = sorted(entries, key=lambda e: e.started_at)
        for e, (pts, mins) in zip(by_user, [(100, 30), (100, 10), (60, 5)]):
            await s.execute(update(ContestEntry).where(ContestEntry.contest_slug == c["slug"], ContestEntry.user_id == e.user_id)
                            .values(points=pts, last_improved_at=e.started_at + timedelta(minutes=mins)))
        await s.commit()
    board = (await client.get(f"/contests/{c['slug']}", headers=users[0])).json()["leaderboard"]
    assert [(b["points"], b["seconds"]) for b in board] == [(100, 600), (100, 1800), (60, 300)]  # ties go to the faster run
    assert board[1]["is_me"] and board[2]["display_name"] == "Private learner" and board[2]["username"] is None


async def test_record_ignores_other_problems_and_keeps_the_best(client, learner):
    c = (await client.get("/contests/current")).json()
    await client.post(f"/contests/{c['slug']}/enter", headers=learner)
    await client.get("/me", headers=learner)
    async with SessionLocal() as s:
        user_id = (await s.execute(ContestEntry.__table__.select().where(ContestEntry.contest_slug == c["slug"]))).first().user_id
        kind, slug = c["items"][2]["key"].split(":", 1)  # the Advanced challenge: 300 points
        await contests.record(s, user_id, kind, slug, 50)
        await contests.record(s, user_id, kind, slug, 40)
        await contests.record(s, user_id, "challenge", "not-in-this-contest", 100)
        await s.commit()
    me = (await client.get(f"/contests/{c['slug']}/mine", headers=learner)).json()
    assert me["points"] == 150 and list(me["scores"]) == [c["items"][2]["key"]]


async def test_finished_contests_refuse_entries(client, learner):
    c = (await client.get("/contests/current")).json()
    async with SessionLocal() as s:
        await s.execute(update(Contest).where(Contest.slug == c["slug"]).values(ends_at=datetime.now(UTC) - timedelta(minutes=1)))
        await s.commit()
    assert (await client.post(f"/contests/{c['slug']}/enter", headers=learner)).status_code == 409
    assert (await client.get("/contests/nope")).status_code == 404
    assert (await client.post("/contests/current/enter")).status_code == 401
