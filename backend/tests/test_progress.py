"""Phase 6: the XP ledger, leaderboards, the daily challenge, streaks and achievements, all from scored work."""
import uuid
from datetime import UTC, date, datetime, timedelta

import pytest
from sqlalchemy import select

from app import scoring
from app.challenges import ALL, FunctionChallenge, PytestChallenge
from app.db import SessionLocal
from app.models import UserProfile, XpEvent

pytestmark = pytest.mark.usefixtures("execution_service")
SOLUTIONS = {c.slug: c.solution_py if isinstance(c, FunctionChallenge) else c.model_tests
             for c in ALL if isinstance(c, (FunctionChallenge, PytestChallenge))}


@pytest.fixture
def new_user(auth, client):
    async def make(public=True):
        h = auth(sub=str(uuid.uuid4()), email=f"p{uuid.uuid4().hex[:8]}@example.com")
        me = (await client.get("/me", headers=h)).json()
        if not public:
            await client.patch("/me", headers=h, json={"is_public": False})
        return h, me["username"]
    return make


async def _uid(username):
    async with SessionLocal() as s:
        return await s.scalar(select(UserProfile.user_id).where(UserProfile.username == username))


async def _add(username, amount, category="coding", days_ago=0, source="mission", slug="x"):
    async with SessionLocal() as s:
        s.add(XpEvent(user_id=await _uid(username), amount=amount, source=source, slug=slug, category=category,
                      created_at=datetime.now(UTC) - timedelta(days=days_ago)))
        await s.commit()


def test_streaks():
    t = date(2026, 12, 22)
    d = lambda n: t - timedelta(days=n)  # noqa: E731
    assert scoring.streaks(set(), t) == (0, 0)
    assert scoring.streaks({d(0), d(1), d(2)}, t) == (3, 3)
    assert scoring.streaks({d(1), d(2)}, t) == (2, 2)  # nothing yet today: the streak is still alive
    assert scoring.streaks({d(2), d(3), d(10), d(11), d(12), d(13)}, t) == (0, 4)


async def test_daily_solve_grants_ledger_xp_bonus_once_and_badges(client, new_user):
    h, name = await new_user()
    daily = (await client.get("/daily")).json()
    slug = daily["challenge"]["slug"]
    r = (await client.post(f"/challenges/{slug}/submit", headers=h, json={"language": "python", "code": SOLUTIONS[slug]})).json()
    assert r["score"] == 100 and r["daily_bonus"] == scoring.DAILY_BONUS
    assert {"first-solve", "daily-habit"} <= {a["slug"] for a in r["new_achievements"]}
    again = (await client.post(f"/challenges/{slug}/submit", headers=h, json={"language": "python", "code": SOLUTIONS[slug]})).json()
    assert again["daily_bonus"] == 0 and again["xp_awarded"] == 0 and again["new_achievements"] == []
    assert (await client.get("/daily", headers=h)).json()["solved_by_me"] is True
    stats = (await client.get("/me/stats", headers=h)).json()
    assert stats["xp"] == r["xp_awarded"] + scoring.DAILY_BONUS
    assert stats["counts"]["challenges_solved"] == 1 and stats["counts"]["daily_solved"] == 1
    assert stats["streak"] == {"current": 1, "longest": 1}
    assert stats["activity"][-1]["count"] >= 1 and len(stats["activity"]) == 365
    assert {e["source"] for e in stats["recent"]} == {"challenge", "daily"}
    assert sum(w["xp"] for w in stats["weekly_xp"]) == stats["xp"]
    badges = {b["slug"]: b for b in (await client.get("/me/achievements", headers=h)).json()}
    assert badges["first-solve"]["earned_at"] and not badges["solver-10"]["earned_at"]
    assert badges["solver-10"]["progress"] == 1 and badges["solver-10"]["target"] == 10


async def test_leaderboard_periods_categories_and_privacy(client, new_user):
    cat = "manual"
    (a, an), (b, bn), (c, cn) = await new_user(), await new_user(), await new_user(public=False)
    await _add(an, 900_000, cat)
    await _add(bn, 800_000, cat)
    await _add(bn, 500_000, cat, days_ago=45)  # long ago: counts all-time, not this month
    await _add(cn, 850_000, cat)
    top = (await client.get(f"/leaderboard?category={cat}&limit=3", headers=a)).json()
    assert [e["username"] for e in top["entries"]] == [bn, an, None]  # b: 1.3M all-time
    assert top["entries"][2]["display_name"] == "Private learner"
    assert top["entries"][1]["is_me"] is True and top["me"] == {"xp": 900_000, "rank": 2}
    month = (await client.get(f"/leaderboard?period=month&category={cat}&limit=3")).json()
    assert [e["xp"] for e in month["entries"]] == [900_000, 850_000, 800_000] and month["me"] is None
    week = (await client.get(f"/leaderboard?period=week&category={cat}&limit=3")).json()
    assert week["entries"][0]["username"] == an
    other = (await client.get("/leaderboard?category=api&limit=100", headers=c)).json()
    assert an not in {e["username"] for e in other["entries"]} and other["me"]["rank"] is None
    assert (await client.get("/leaderboard?category=nope")).status_code == 422


async def test_public_progress(client, new_user):
    h, name = await new_user()
    await _add(name, 120, "api", source="lab_task", slug="get-products")
    p = (await client.get(f"/profiles/{name}/progress")).json()
    assert p["xp"] == 120 and p["rank"] >= 1
    assert {a["slug"] for a in p["achievements"]} == set()  # badges are awarded by checks, which run on scored actions
    await client.get("/me/achievements", headers=h)
    p = (await client.get(f"/profiles/{name}/progress")).json()
    assert "xp-100" in {a["slug"] for a in p["achievements"]} and "progress" not in p["achievements"][0]
    _, private = await new_user(public=False)
    assert (await client.get(f"/profiles/{private}/progress")).status_code == 404


async def test_lab_missions_write_ledger_events(client, new_user):
    h, name = await new_user()
    base = (await client.post("/lab/web/session", headers=h)).json()["base"]
    await client.post(f"{base}/signup/", data=dict(name="Grace Hopper", username=f"g{uuid.uuid4().hex[:6]}", email="g@example.com",
                                                   age="17", country="Other", password="Cobol1959x", confirm="Cobol1959x", terms="yes"))
    report = {"title": "Age 17 is accepted", "area": "Registration form", "category": "Validation", "steps": "1. Enter age 17\n2. Submit",
              "expected": "Rejected", "actual": "Account created", "severity": "High", "priority": "P2"}
    r = (await client.post("/lab/web/missions/hunt-signup-form/submit", headers=h, json={"reports": [report]})).json()
    assert r["xp_awarded"] > 0 and "first-bug" in {a["slug"] for a in r["new_achievements"]}
    stats = (await client.get("/me/stats", headers=h)).json()
    assert {c["slug"]: c["xp"] for c in stats["categories"]}["manual"] == r["xp_awarded"]
