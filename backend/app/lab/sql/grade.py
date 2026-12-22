"""Grades SQL lab answers. Learner SQL runs only in the execution sandbox (a `python` job with the stdlib sqlite3);
the reference answers run here, on our own data. The hidden copy's rows are never sent back to the learner."""
import json
import sqlite3
from functools import cache

from ...execution import run_job
from . import data
from .tasks import SqlTask

MAX_ROWS = 300

RUNNER = r'''
import json, os, sqlite3, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # isolated mode leaves the run folder off the path
from task import MODE, LEARNER, CHECKS
import practice, hidden

MAX_ROWS = 300
READ_ONLY = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION, sqlite3.SQLITE_RECURSIVE}
NEVER = {sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH, sqlite3.SQLITE_PRAGMA}


def value(v):
    return v if v is None or isinstance(v, (int, float, str)) else repr(v)


def rows_of(cur):
    rows = cur.fetchmany(MAX_ROWS + 1)
    return [[value(v) for v in r] for r in rows[:MAX_ROWS]], len(rows) > MAX_ROWS


def run(script):
    db = sqlite3.connect(":memory:")
    db.executescript(script)
    deadline = time.monotonic() + 3
    db.set_progress_handler(lambda: 1 if time.monotonic() > deadline else 0, 5000)
    db.set_authorizer(lambda action, *a: sqlite3.SQLITE_DENY if action in NEVER or (MODE == "query" and action not in READ_ONLY) else sqlite3.SQLITE_OK)
    try:
        if MODE == "query":
            cur = db.execute(LEARNER)
            if cur.description is None:
                return {"ok": False, "error": "Your SQL didn't return any columns. Write a SELECT."}
            rows, more = rows_of(cur)
            return {"ok": True, "columns": [d[0] for d in cur.description], "rows": rows, "more": more}
        db.executescript(LEARNER)
        db.set_authorizer(None)
        out = []
        for q in CHECKS:
            rows, more = rows_of(db.execute(q))
            out.append(rows)
        return {"ok": True, "checks": out}
    except sqlite3.OperationalError as e:
        msg = "Your SQL ran for too long and was stopped." if "interrupted" in str(e) else str(e)
        return {"ok": False, "error": msg}
    except (sqlite3.Error, ValueError) as e:
        return {"ok": False, "error": str(e)}


print("@@RESULT@@" + json.dumps({"practice": run(practice.SQL), "hidden": run(hidden.SQL)}))
'''


def _norm_value(v):
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, (int, float)):
        return round(float(v), 2)
    return v


def norm(rows: list) -> list:
    """Order-insensitive, type-tolerant form of a result: 3 and 3.0 compare equal, floats to 2 decimals."""
    return sorted((tuple(_norm_value(v) for v in r) for r in rows), key=repr)


def _run_here(script: str, sql: str, mode: str, checks: list[str]):
    db = sqlite3.connect(":memory:")
    db.executescript(script)
    if mode == "query":
        cur = db.execute(sql)
        return [list(r) for r in cur.fetchall()]
    db.executescript(sql)
    return [[list(r) for r in db.execute(q).fetchall()] for q in checks]


@cache
def expected(slug: str, which: str):
    from .tasks import BY_SLUG
    t = BY_SLUG[slug]
    return _run_here(data.practice() if which == "practice" else data.hidden(), t.reference, t.mode, tuple(t.checks))


def job(t: SqlTask, sql: str) -> dict:
    files = {
        "main.py": RUNNER,
        "task.py": f"MODE = {t.mode!r}\nLEARNER = {sql!r}\nCHECKS = {list(t.checks)!r}\n",
        "practice.py": f"SQL = {data.practice()!r}\n",
        "hidden.py": f"SQL = {data.hidden()!r}\n",
    }
    return {"kind": "python", "files": files, "main": "main.py", "limits": {"wall_s": 10, "cpu_s": 8, "mem_mb": 256}}


def _compare(t: SqlTask, got: dict, which: str) -> tuple[bool, str]:
    if not got.get("ok"):
        return False, got.get("error") or "Your SQL failed."
    want = expected(t.slug, which)
    if t.mode == "query":
        if got.get("more"):
            return False, f"Your query returned more than {MAX_ROWS} rows."
        rows = got["rows"]
        if rows and len(rows[0]) != len(t.columns):
            return False, f"Return exactly {len(t.columns)} columns: {', '.join(t.columns)}."
        a, b = norm(rows), norm(want)
        if a == b:
            return True, "Correct."
        missing = len([r for r in b if r not in a])
        extra = len([r for r in a if r not in b])
        bits = [f"{missing} expected row{'s' if missing != 1 else ''} missing" if missing else "",
                f"{extra} row{'s' if extra != 1 else ''} that shouldn't be there" if extra else ""]
        return False, "Not quite: " + " and ".join(x for x in bits if x) + "." if any(bits) else "Not quite."
    for name, a, b in zip(t.columns, got["checks"], want):
        if norm(a) != norm(b):
            return False, f"After your statements, the {name} table isn't in the expected state."
    return True, "Correct: every table checked is in the expected state."


async def grade(t: SqlTask, sql: str) -> dict:
    """Runs the learner's SQL on both copies in the sandbox. Raises ExecutionUnavailable when the runner is down."""
    res = await run_job(job(t, sql))
    marker = "@@RESULT@@"
    if res["status"] != "ok" or marker not in res["stdout"]:
        status = {"timeout": "Your SQL ran for too long and was stopped."}.get(res["status"], "The SQL runner failed. Try again.")
        return {"status": "error", "score": 0, "practice": {"passed": False, "message": status}, "hidden": {"passed": False, "message": status}}
    got = json.loads(res["stdout"].split(marker, 1)[1])
    p_ok, p_msg = _compare(t, got["practice"], "practice")
    h_ok, h_msg = _compare(t, got["hidden"], "hidden")
    if p_ok and not h_ok:
        h_msg = ("Your SQL gives the wrong answer on a second copy of the database with different data. "
                 "Make sure it finds the problem instead of relying on particular ids or values.")
    elif not h_ok:
        h_msg = "Fix the practice copy first."
    practice = {"passed": p_ok, "message": p_msg}
    if t.mode == "query" and got["practice"].get("ok"):
        practice |= {"columns": got["practice"]["columns"], "rows": got["practice"]["rows"][:50],
                     "expected_rows": len(expected(t.slug, "practice"))}
    score = 50 * p_ok + 50 * h_ok
    return {"status": "passed" if score == 100 else "failed", "score": score, "practice": practice,
            "hidden": {"passed": h_ok, "message": "Correct on the hidden copy too." if h_ok else h_msg}}
