"""SQL Testing Lab: every reference answer passes through the real sandbox, common wrong answers are caught,
answers tied to the practice copy fail on the hidden copy, and the hidden copy's data never leaves the server."""
import sqlite3
import uuid

import pytest

from app.lab.sql import data
from app.lab.sql.grade import expected, norm
from app.lab.sql.tasks import BY_SLUG, TASKS

pytestmark = pytest.mark.usefixtures("execution_service")


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"sql-{uuid.uuid4().hex[:6]}@example.com")


async def submit(client, headers, slug, sql):
    r = await client.post(f"/lab/sql/tasks/{slug}/submit", json={"sql": sql}, headers=headers)
    assert r.status_code == 200, r.text
    return r.json()


def test_both_copies_contain_every_problem_with_different_answers():
    for t in TASKS:
        p, h = expected(t.slug, "practice"), expected(t.slug, "hidden")
        if t.mode == "query":
            assert p and h and norm(p) != norm(h), t.slug
        else:  # a data fix must change something on both copies
            for script, want in ((data.practice(), p), (data.hidden(), h)):
                db = sqlite3.connect(":memory:")
                db.executescript(script)
                before = [[list(r) for r in db.execute(q).fetchall()] for q in t.checks]
                assert any(norm(a) != norm(b) for a, b in zip(before, want)), t.slug


async def test_info_sends_practice_copy_only(client):
    d = (await client.get("/lab/sql/info")).json()
    assert d["practice_sql"] == data.practice() and len(d["tasks"]) == len(TASKS)
    hidden_only = data.hidden().split("INSERT INTO", 1)[1]
    assert hidden_only not in str(d)
    assert all("reference" not in t and "why" not in t for t in d["tasks"])


@pytest.mark.parametrize("task", TASKS, ids=lambda t: t.slug)
async def test_reference_answers_pass(client, learner, task):
    r = await submit(client, learner, task.slug, task.reference)
    assert r["score"] == 100 and r["practice"]["passed"] and r["hidden"]["passed"], r
    assert r["xp_awarded"] == task.xp and r["why"] == task.why


WRONG = {
    "missing-emails": "SELECT id, name FROM customers WHERE email IS NULL",
    "bad-quantities": "SELECT id, order_id, quantity FROM order_items WHERE quantity < 0",
    "unsellable-products": "SELECT id, name, price, stock FROM products WHERE price <= 0 AND stock < 0",
    "orders-by-status": "SELECT status, COUNT(shipped_at) FROM orders GROUP BY status",
    "orphan-orders": "SELECT o.id, o.customer_id FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.email IS NULL",
    "orders-without-items": "SELECT id, total FROM orders WHERE total = 0",
    "duplicate-customers": "SELECT email, COUNT(*) FROM customers WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*) > 1",
    "bad-ship-dates": "SELECT id, created_at, shipped_at FROM orders WHERE status = 'shipped' AND shipped_at IS NULL",
    "wrong-totals": "SELECT o.id, o.total, ROUND(SUM(i.unit_price), 2) FROM orders o JOIN order_items i ON i.order_id = o.id "
                    "GROUP BY o.id HAVING ABS(o.total - SUM(i.unit_price)) > 0.005",
    "overpaid-orders": "SELECT o.id, o.total, MAX(p.amount) FROM orders o JOIN payments p ON p.order_id = o.id "
                       "GROUP BY o.id HAVING MAX(p.amount) > o.total",
    "merge-duplicates": "DELETE FROM customers WHERE id IN (SELECT d.id FROM customers d JOIN customers k "
                        "ON LOWER(TRIM(k.email)) = LOWER(TRIM(d.email)) AND k.id < d.id);",
    "fix-totals": "UPDATE orders SET total = (SELECT ROUND(SUM(quantity * unit_price), 2) FROM order_items WHERE order_id = orders.id);",
}


def test_every_task_has_a_wrong_answer():
    assert set(WRONG) == set(BY_SLUG)


@pytest.mark.parametrize("slug", sorted(WRONG))
async def test_common_mistakes_are_caught(client, learner, slug):
    r = await submit(client, learner, slug, WRONG[slug])
    assert r["score"] < 100 and r["xp_awarded"] < BY_SLUG[slug].xp, r


def _hardcoded(slug: str) -> str:
    """An answer that lists the practice copy's rows by id: right there, wrong on the hidden copy."""
    t = BY_SLUG[slug]
    ids = ", ".join(str(r[0]) for r in expected(slug, "practice"))
    table = {"missing-emails": "customers", "orphan-orders": "orders"}[slug]
    return f"SELECT {', '.join(t.columns)} FROM {table} WHERE id IN ({ids})"


@pytest.mark.parametrize("slug", ["missing-emails", "orphan-orders"])
async def test_hardcoded_ids_fail_on_the_hidden_copy(client, learner, slug):
    r = await submit(client, learner, slug, _hardcoded(slug))
    assert r["practice"]["passed"] and not r["hidden"]["passed"] and r["score"] == 50
    assert "second copy" in r["hidden"]["message"]
    assert "rows" not in r["hidden"]  # the hidden copy's rows are never returned


async def test_query_tasks_are_read_only_and_runaway_sql_stops(client, learner):
    r = await submit(client, learner, "missing-emails", "DELETE FROM customers")
    assert r["score"] == 0 and "not authorized" in r["practice"]["message"]
    r = await submit(client, learner, "missing-emails", "ATTACH DATABASE 'x.db' AS x")
    assert r["score"] == 0
    loop = "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT COUNT(*), 1 FROM n"
    r = await submit(client, learner, "missing-emails", loop)
    assert r["score"] == 0 and "too long" in r["practice"]["message"]


async def test_xp_is_paid_once_and_shows_in_progress(client, learner):
    t = BY_SLUG["bad-quantities"]
    assert (await submit(client, learner, t.slug, t.reference))["xp_awarded"] == t.xp
    assert (await submit(client, learner, t.slug, t.reference))["xp_awarded"] == 0
    mine = (await client.get("/lab/sql/tasks/mine", headers=learner)).json()
    assert mine["best"] == {t.slug: 100} and mine["why"][t.slug] == t.why
    stats = (await client.get("/me/stats", headers=learner)).json()
    assert {"slug": "database", "name": "Database testing", "xp": t.xp} in stats["categories"]
    assert stats["counts"]["lab_tasks"] == 1


async def test_submitting_needs_sign_in(client):
    assert (await client.post("/lab/sql/tasks/missing-emails/submit", json={"sql": "SELECT 1"})).status_code == 401
