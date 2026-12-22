"""Capstone: make the UI, the API and the database agree.

LedgerLane, a small shop, is shown three ways: store pages (a web lab app), a JSON API and a SQLite copy of its
database. Each learner's copy has its own seed. Six fields are planted so that exactly one layer disagrees with
the other two; the learner finds each one and names the layer that's wrong. The plant list is server-only (it can
be worked out only by comparing the layers, which is the exercise).
"""
import random
import secrets
from dataclasses import dataclass, field

from .web.core import Page, e, layout, money

APP = "agree"
BRAND, COLOR = "LedgerLane", "#7c3aed"
AREAS: list[str] = []
LAYERS = ("ui", "api", "db")
FIELDS = {"product": ("name", "price", "stock"), "order": ("status", "total")}
STATUSES = ("placed", "paid", "shipped", "delivered", "cancelled")
NAMES = ["Desk Lamp", "Travel Mug", "USB-C Hub", "Notebook A5", "Wireless Mouse", "Laptop Stand", "Gel Pens (5)",
         "Water Bottle", "Webcam HD", "Plant Pot", "Coffee Grinder", "Phone Stand", "Cable Tidy", "Monitor Light"]
CUSTOMERS = ["Asha Rao", "Ben Okafor", "Chen Silva", "Dara Novak", "Elif Kim", "Farid Haddad", "Grace Meyer", "Hugo Costa"]


@dataclass(frozen=True)
class Plant:
    record: str  # product | order
    id: int
    field: str
    layer: str  # the layer that's wrong
    value: object  # what that layer shows


@dataclass
class State:
    seed: int = field(default_factory=lambda: secrets.randbits(32))


def truth(seed: int) -> tuple[dict, dict]:
    rng = random.Random(seed)
    products = {i: {"id": i, "name": n, "price": round(rng.uniform(4, 120), 2), "stock": rng.randint(0, 60)}
                for i, n in enumerate(rng.sample(NAMES, 10), 1)}
    orders = {}
    for i, oid in enumerate(range(7001, 7009)):
        lines = rng.sample(list(products.values()), rng.randint(1, 3))
        total = round(sum(p["price"] * rng.randint(1, 3) for p in lines), 2)
        orders[oid] = {"id": oid, "customer": CUSTOMERS[i], "status": rng.choice(STATUSES), "total": total,
                       "items": len(lines)}
    return products, orders


def _wrong(rng: random.Random, record: str, fld: str, right):
    if fld == "price":
        return round(right + rng.choice([-1, 1]) * rng.choice([1.0, 0.5, 2.5, 10.0]), 2) if right > 11 else round(right + 1.0, 2)
    if fld == "stock":
        return right + rng.choice([-1, 1]) * rng.randint(1, 5) if right > 5 else right + rng.randint(2, 9)
    if fld == "name":
        return right[:-1] if len(right) > 6 else right + "s"
    if fld == "status":
        return rng.choice([s for s in STATUSES if s != right])
    return round(right + rng.choice([-1, 1]) * rng.choice([5.0, 9.99, 0.01, 12.5]), 2)  # total


def plants(seed: int) -> list[Plant]:
    """Six planted disagreements: two per layer, on distinct fields."""
    rng = random.Random(seed ^ 0x5EED)
    products, orders = truth(seed)
    spots = [("product", pid, f) for pid in products for f in FIELDS["product"]] + \
            [("order", oid, f) for oid in orders for f in FIELDS["order"]]
    chosen = rng.sample(spots, 6)
    layers = list(LAYERS) * 2
    rng.shuffle(layers)
    out = []
    for (record, rid, fld), layer in zip(chosen, layers):
        right = (products if record == "product" else orders)[rid][fld]
        out.append(Plant(record, rid, fld, layer, _wrong(rng, record, fld, right)))
    return out


def view(seed: int, layer: str) -> tuple[dict, dict]:
    """The shop as one layer shows it."""
    products, orders = truth(seed)
    for p in plants(seed):
        if p.layer == layer:
            (products if p.record == "product" else orders)[p.id][p.field] = p.value
    return products, orders


def database_sql(seed: int) -> str:
    products, orders = view(seed, "db")
    q = lambda v: "'" + str(v).replace("'", "''") + "'" if isinstance(v, str) else repr(v)  # noqa: E731
    return ("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL, stock INTEGER NOT NULL);\n"
            "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, status TEXT NOT NULL, total REAL NOT NULL, items INTEGER NOT NULL);\n"
            "INSERT INTO products VALUES\n" + ",\n".join(f"  ({p['id']}, {q(p['name'])}, {p['price']!r}, {p['stock']})" for p in products.values()) + ";\n"
            "INSERT INTO orders VALUES\n" + ",\n".join(f"  ({o['id']}, {q(o['customer'])}, {q(o['status'])}, {o['total']!r}, {o['items']})" for o in orders.values()) + ";\n")


def api(seed: int, path: str) -> tuple[int, object]:
    products, orders = view(seed, "api")
    parts = [p for p in path.strip("/").split("/") if p]
    if parts == ["products"]:
        return 200, {"items": list(products.values()), "total": len(products)}
    if parts == ["orders"]:
        return 200, {"items": list(orders.values()), "total": len(orders)}
    if len(parts) == 2 and parts[0] in ("products", "orders") and parts[1].isdigit():
        rec = (products if parts[0] == "products" else orders).get(int(parts[1]))
        return (200, rec) if rec else (404, {"error": "not_found", "message": f"No {parts[0][:-1]} {parts[1]}"})
    return 404, {"error": "not_found", "message": "Try /products, /products/{id}, /orders or /orders/{id}"}


# ── store pages (served by the web lab's app route) ──────────────────────────

def handle(ws, state: State, method: str, path: str, form: dict, query: dict, base: str) -> Page:
    products, orders = view(state.seed, "ui")

    def page(title, body, p):
        return Page(body=layout(app=APP, brand=BRAND, color=COLOR, title=title, path=p, base=base, body=body,
                                nav=[("/", "Products"), ("/orders", "Orders")]))

    if path == "/":
        cards = "".join(
            f'<div class="card" data-testid="product-{p["id"]}"><a href="{base}/products/{p["id"]}"><b>{e(p["name"])}</b></a>'
            f'<p class="row"><span>£{money(p["price"])}</span><span class="tag">{p["stock"]} in stock</span></p>'
            f'<p class="muted">Product #{p["id"]}</p></div>' for p in products.values())
        return page("Products", f'<h1>Products</h1><div class="grid">{cards}</div>', path)
    if path.startswith("/products/") and path[10:].isdigit() and int(path[10:]) in products:
        p = products[int(path[10:])]
        return page(p["name"], f'<h1>{e(p["name"])}</h1><div class="card"><p>Price: <b>£{money(p["price"])}</b></p>'
                               f'<p>Stock: {p["stock"]}</p><p class="muted">Product #{p["id"]}</p></div>', path)
    if path == "/orders":
        rows = "".join(f'<tr><td><a href="{base}/orders/{o["id"]}">#{o["id"]}</a></td><td>{e(o["customer"])}</td>'
                       f'<td><span class="tag">{e(o["status"])}</span></td><td class="num">£{money(o["total"])}</td></tr>'
                       for o in orders.values())
        return page("Orders", f'<h1>Orders</h1><div class="card"><table><tr><th>Order</th><th>Customer</th><th>Status</th>'
                              f'<th class="num">Total</th></tr>{rows}</table></div>', path)
    if path.startswith("/orders/") and path[8:].isdigit() and int(path[8:]) in orders:
        o = orders[int(path[8:])]
        return page(f"Order #{o['id']}", f'<h1>Order #{o["id"]}</h1><div class="card"><p>Customer: {e(o["customer"])}</p>'
                                         f'<p>Status: <span class="tag">{e(o["status"])}</span></p><p>Items: {o["items"]}</p>'
                                         f'<p>Total: <b>£{money(o["total"])}</b></p></div>', path)
    return Page(status=404, body=layout(app=APP, brand=BRAND, color=COLOR, title="Not found", path=path, base=base,
                                        body="<h1>Page not found</h1>", nav=[("/", "Products"), ("/orders", "Orders")]))


# ── the mission ──────────────────────────────────────────────────────────────

@dataclass(frozen=True)
class Capstone:
    slug: str = "capstone-ui-api-db"
    title: str = "Capstone: make the UI, API and database agree"
    app: str = APP
    difficulty: str = "Advanced"
    xp: int = 150
    kind: str = "capstone"
    technique: str = "Cross-layer reconciliation"
    summary: str = "One shop, three views: the store pages, the JSON API and the database. Find the six places where one layer disagrees with the other two."
    brief: str = ("LedgerLane shows the same products and orders in three places. Before release, prove they agree. "
                  "Compare the **store pages**, the **API** and the **database**: six fields have been planted so that "
                  "exactly one layer disagrees with the other two. For each, record the product or order, the field, and "
                  "the layer that's wrong (the odd one out). Your copy of the shop is your own; other learners' differ.")
    requirements: tuple = (
        "Product name, price and stock are the same in the store, the API and the database.",
        "Order status and total are the same in the store, the API and the database.",
        "When two layers agree and one doesn't, the odd one out is the wrong layer.",
        "Reset gives you a fresh shop with new disagreements (and forgets nothing you've already scored).",
    )


CAPSTONE = Capstone()
MAX_FINDINGS = 20


def score(seed: int, findings: list[dict]) -> dict:
    """Full credit for the right record, field and layer; half for the right record and field but the wrong layer."""
    planted = {(p.record, p.id, p.field): p for p in plants(seed)}
    seen: set = set()
    results, credit, false = [], 0.0, 0
    for i, f in enumerate(findings):
        key = (f["record"], f["id"], f["field"])
        p = planted.get(key)
        if p is None or key in seen:
            false += p is None
            results.append({"index": i, "verdict": "duplicate" if p else "wrong",
                            "note": "You've already recorded this one." if p else "These layers agree on this field."})
            continue
        seen.add(key)
        if f["layer"] == p.layer:
            credit += 1
            results.append({"index": i, "verdict": "correct", "note": "Right field and right layer."})
        else:
            credit += 0.5
            results.append({"index": i, "verdict": "partial", "note": "Right field, but another layer is the odd one out."})
    penalty = 5 * max(0, false - 1)
    value = max(0, min(100, round(100 * credit / len(planted)) - penalty))
    return {"score": value, "found": len(seen), "total": len(planted), "false_findings": false, "penalty": penalty, "findings": results}
