"""Run SQL against a fresh in-memory copy of the sample shop database and print results.

Usage: python3 run_sql.py <seed.sql> < query.sql   (the seed comes from src/content/sql-shop.ts)
Each SELECT prints a header line and one line per row, columns joined by " | ".
Statements that change data print "N row(s) affected".
"""
import sqlite3, sys

seed = open(sys.argv[1], encoding="utf8").read()
query = sys.stdin.read()
db = sqlite3.connect(":memory:")
db.executescript(seed)                 # order 107 deliberately references a missing customer
db.execute("PRAGMA foreign_keys = ON")

def fmt(v):
    if v is None:
        return "NULL"
    if isinstance(v, float):
        return f"{v:.2f}"
    return str(v)

blocks = []
buf = ""
for line in query.splitlines(keepends=True):
    buf += line
    if sqlite3.complete_statement(buf):
        blocks.append(buf.strip())
        buf = ""
if buf.strip():
    blocks.append(buf.strip())

def first_keyword(stmt):
    code = [l for l in stmt.splitlines() if l.strip() and not l.strip().startswith("--")]
    return code[0].split(None, 1)[0].upper() if code else ""

first = True
for stmt in blocks:
    cur = db.execute(stmt)
    if cur.description:
        if not first:
            print()
        first = False
        print(" | ".join(d[0] for d in cur.description))
        for row in cur.fetchall():
            print(" | ".join(fmt(v) for v in row))
    elif cur.rowcount >= 0 and first_keyword(stmt) in ("INSERT", "UPDATE", "DELETE"):
        if not first:
            print()
        first = False
        print(f"{cur.rowcount} row(s) affected")
