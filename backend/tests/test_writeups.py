"""Post-solve write-ups: every challenge has one, none quotes a hidden case, and they unlock only after a full solve."""
import json
import uuid
from datetime import UTC, datetime

from app.challenges import ALL, FunctionChallenge, PytestChallenge
from app.challenges.writeups import WRITEUPS
from app.db import SessionLocal
from app.models import Completion


def test_every_challenge_has_a_writeup():
    slugs = {c.slug for c in ALL}
    assert slugs == set(WRITEUPS), (slugs ^ set(WRITEUPS))
    for slug, (approach, time_cost, space_cost) in WRITEUPS.items():
        assert len(approach) > 80, slug
        assert time_cost and space_cost, slug


def test_no_writeup_quotes_a_hidden_case():
    for c in ALL:
        if not isinstance(c, FunctionChallenge):
            continue
        text = WRITEUPS[c.slug][0]
        for case in c.cases:
            if not case.hidden:
                continue
            for arg in case.args:
                # strings count as quoted when they appear in quotes or backticks; other values as JSON
                forms = [f"'{arg}'", f'"{arg}"', f"`{arg}`"] if isinstance(arg, str) else [json.dumps(arg)]
                if len(json.dumps(arg)) >= 4:
                    for f in forms:
                        assert f not in text, f"{c.slug} write-up quotes hidden input {f!r}"


async def solve(sub: str, slug: str, score: int = 100):
    async with SessionLocal() as s:
        s.add(Completion(user_id=uuid.UUID(sub), kind="challenge", slug=slug, best_score=score, xp_earned=0,
                         completed_at=datetime.now(UTC) if score == 100 else None))
        await s.commit()


async def test_writeup_needs_sign_in(client):
    r = await client.get("/challenges/two-sum/writeup")
    assert r.status_code == 401


async def test_writeup_locked_until_fully_solved(client, auth):
    sub = str(uuid.uuid4())
    h = auth(sub=sub, email=f"w{sub[:6]}@example.com")
    assert (await client.get("/me", headers=h)).status_code == 200
    r = await client.get("/challenges/two-sum/writeup", headers=h)
    assert r.status_code == 403
    await solve(sub, "two-sum", score=60)  # a partial score isn't enough
    assert (await client.get("/challenges/two-sum/writeup", headers=h)).status_code == 403


async def test_writeup_after_solving_shows_both_languages(client, auth):
    sub = str(uuid.uuid4())
    h = auth(sub=sub, email=f"w{sub[:6]}@example.com")
    await client.get("/me", headers=h)
    await solve(sub, "two-sum")
    r = await client.get("/challenges/two-sum/writeup", headers=h)
    assert r.status_code == 200, r.text
    body = r.json()
    spec = next(c for c in ALL if c.slug == "two-sum")
    assert body["kind"] == "solution" and body["time"] == "O(n)"
    assert body["code"] == {"python": spec.solution_py, "java": spec.solution_java}
    # solving one challenge unlocks only that one
    assert (await client.get("/challenges/reverse-words/writeup", headers=h)).status_code == 403


async def test_test_writing_writeup_lists_the_bugs(client, auth):
    sub = str(uuid.uuid4())
    h = auth(sub=sub, email=f"w{sub[:6]}@example.com")
    await client.get("/me", headers=h)
    await solve(sub, "test-retry-helper")
    body = (await client.get("/challenges/test-retry-helper/writeup", headers=h)).json()
    spec = next(c for c in ALL if c.slug == "test-retry-helper")
    assert isinstance(spec, PytestChallenge)
    assert body["kind"] == "tests" and body["code"] == {"python": spec.model_tests}
    assert body["bugs"] == [what for what, _ in spec.mutants]
