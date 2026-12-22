"""Builds the lab's shop database as one SQL script. The same generator makes two copies with different seeds:
the practice copy learners query in their browser, and a hidden copy used only when grading, so an answer must
find the problem, not remember ids. Every copy contains each kind of planted data problem at least twice."""
import random
from functools import cache

SCHEMA = """CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  country TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  shipped_at TEXT,
  total REAL NOT NULL
);
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);
CREATE TABLE payments (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  method TEXT NOT NULL,
  paid_at TEXT NOT NULL
);"""

FIRST = ["Asha", "Ben", "Chen", "Dara", "Elif", "Farid", "Grace", "Hugo", "Ines", "Jonas", "Kemi", "Liam", "Maya",
         "Nikhil", "Olga", "Pedro", "Quinn", "Rosa", "Sami", "Tara", "Uma", "Victor", "Wen", "Yusuf", "Zara"]
LAST = ["Rao", "Okafor", "Silva", "Novak", "Kim", "Haddad", "Meyer", "Costa", "Ito", "Byrne", "Patel", "Larsen"]
COUNTRIES = ["IN", "GB", "US", "DE", "BR", "NG", "JP", "FR"]
PRODUCTS = [("Wireless mouse", "Electronics", 24.99), ("USB-C cable", "Electronics", 9.5), ("Desk lamp", "Home", 32.0),
            ("Notebook A5", "Stationery", 4.25), ("Water bottle", "Home", 15.75), ("Headphones", "Electronics", 79.0),
            ("Gel pens (5)", "Stationery", 6.4), ("Laptop stand", "Electronics", 45.0), ("Plant pot", "Home", 12.3),
            ("Sticky notes", "Stationery", 3.15), ("Webcam", "Electronics", 54.9), ("Coffee mug", "Home", 8.8)]
STATUSES = ["pending", "paid", "shipped", "shipped", "cancelled"]
METHODS = ["card", "upi", "paypal", "bank_transfer"]


def _q(v) -> str:
    if v is None:
        return "NULL"
    if isinstance(v, str):
        return "'" + v.replace("'", "''") + "'"
    return repr(v)


def _when(rng: random.Random, day_from: int = 1, day_to: int = 27) -> tuple[int, int, int]:
    return rng.randint(1, 11), rng.randint(day_from, day_to), rng.randint(8, 21)


def _ts(m: int, d: int, h: int) -> str:
    return f"2026-{m:02d}-{d:02d} {h:02d}:{(m * 7 + d) % 60:02d}"


@cache
def build(seed: int) -> str:
    rng = random.Random(seed)
    n_customers, n_orders = rng.randint(14, 18), rng.randint(24, 30)

    # customers: two with no email, two duplicated later with a differently written email
    customers = []
    names = rng.sample([f"{f} {l}" for f in FIRST for l in LAST], n_customers)
    for i, name in enumerate(names, 1):
        first, last = name.split()
        customers.append([i, name, f"{first.lower()}.{last.lower()}@example.test", rng.choice(COUNTRIES), _ts(*_when(rng))])
    for i, c in enumerate(rng.sample(customers[1:], 2)):
        c[2] = None if i == 0 else ""
    with_email = [c for c in customers if c[2]]
    for j, orig in enumerate(rng.sample(with_email, 2)):
        dup_email = orig[2].upper() if j == 0 else "  " + orig[2].replace("example", "EXAMPLE") + " "
        customers.append([len(customers) + 1, orig[1], dup_email, orig[3], _ts(12, rng.randint(1, 20), 10)])

    # products: one with a zero price, one with negative stock
    products = [[i, n, c, p, rng.randint(0, 120)] for i, (n, c, p) in enumerate(rng.sample(PRODUCTS, 10), 1)]
    zero, negative = rng.sample(products, 2)
    zero[3] = 0.0
    negative[4] = -rng.randint(1, 9)

    orders, items, payments = [], [], []
    ids = list(range(1, n_orders + 1))
    orphan = set(rng.sample(ids, rng.choice([2, 3])))
    empty = set(rng.sample([i for i in ids if i not in orphan], 2))
    rest = [i for i in ids if i not in orphan | empty]
    wrong_total = set(rng.sample(rest, 3))
    bad_qty = set(rng.sample([i for i in rest if i not in wrong_total], 2))
    overpaid = set(rng.sample([i for i in rest if i not in wrong_total | bad_qty], 2))
    no_ship_date = set(rng.sample([i for i in rest if i not in wrong_total | bad_qty | overpaid], 2))
    ship_before = set(rng.sample([i for i in rest if i not in wrong_total | bad_qty | overpaid | no_ship_date], 1))
    ok_products = [p for p in products if p is not zero]

    for oid in ids:
        cust = n_customers + len(customers) + rng.randint(3, 40) if oid in orphan else rng.choice(customers)[0]
        status = rng.choice(STATUSES)
        if oid in overpaid:
            status = "paid"
        if oid in no_ship_date | ship_before:
            status = "shipped"
        m, d, h = _when(rng, 1, 20)
        created = _ts(m, d, h)
        shipped = _ts(m, d + rng.randint(1, 7), h) if status == "shipped" else None
        if oid in no_ship_date:
            shipped = None
        if oid in ship_before:
            shipped = _ts(m, d - 1 if d > 1 else 1, max(h - 3, 0)) if d > 1 else _ts(m, d, max(h - 3, 0))
        total = 0.0
        if oid not in empty:
            for k, p in enumerate(rng.sample(ok_products, rng.randint(1, 3))):
                qty = rng.randint(1, 4)
                if oid in bad_qty and k == 0:
                    qty = rng.choice([0, -1, -2])
                items.append([len(items) + 1, oid, p[0], qty, p[3]])
                total += qty * p[3]
        else:
            total = round(rng.uniform(10, 60), 2)
        total = round(total, 2)
        if oid in wrong_total:
            total = round(total + rng.choice([-1, 1]) * rng.choice([5.0, 9.99, 12.5]), 2)
        orders.append([oid, cust, status, created, shipped, total])
        if status in ("paid", "shipped") and oid not in empty and total > 0:
            payments.append([len(payments) + 1, oid, total, rng.choice(METHODS), _ts(m, d, min(h + 1, 23))])
            if oid in overpaid:
                payments.append([len(payments) + 1, oid, round(total * rng.choice([0.5, 1.0]), 2), rng.choice(METHODS), _ts(m, d, min(h + 2, 23))])

    out = [SCHEMA, ""]
    for table, rows in (("customers", customers), ("products", products), ("orders", orders), ("order_items", items),
                        ("payments", payments)):
        out.append(f"INSERT INTO {table} VALUES\n" + ",\n".join("  (" + ", ".join(_q(v) for v in r) + ")" for r in rows) + ";")
    return "\n".join(out) + "\n"


PRACTICE_SEED = 20261
HIDDEN_SEED = 77003


def practice() -> str:
    return build(PRACTICE_SEED)


def hidden() -> str:
    return build(HIDDEN_SEED)
