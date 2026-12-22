"""Request-builder tasks. Each is checked against what the learner actually sent in their workspace."""
from dataclasses import dataclass
from typing import Callable

from .workspaces import Workspace


@dataclass
class Task:
    slug: str
    title: str
    level: str
    xp: int
    goal: str
    hint: str
    check: Callable[[Workspace], bool]


def sent(ws: Workspace, method: str, path: str, status: int | None = None, **want) -> list[dict]:
    """Log entries matching method, path (exact, or a prefix ending in '/'), status and extra fields."""
    out = []
    for e in ws.log:
        if e["method"] != method or not (e["path"] == path or (path.endswith("/") and e["path"].startswith(path))):
            continue
        if status is not None and e["status"] != status:
            continue
        if all(e.get(k) == v for k, v in want.items()):
            out.append(e)
    return out


def _created_mug(ws: Workspace) -> bool:
    for e in sent(ws, "POST", "/products", 201):
        body = e.get("response") or {}
        pid = body.get("id")
        p = ws.api.products.get(pid)
        if body.get("name") == "QA Arena Mug" and p and p["price"] == 12.5 and p["category"] == "kitchen":
            return True
    return False


def _order_then_stock(ws: Workspace) -> bool:
    entries = list(ws.log)
    for i, e in enumerate(entries):
        if e["method"] == "POST" and e["path"] == "/orders" and e["status"] == 201:
            ids = {line["product_id"] for line in (e.get("response") or {}).get("items", [])}
            for later in entries[i + 1:]:
                if later["method"] == "GET" and later["status"] == 200 and later["path"] in {f"/products/{p}" for p in ids}:
                    return True
    return False


def _patched_price(ws: Workspace) -> bool:
    return any(e.get("request") == {"price": 19.99} or (isinstance(e.get("request"), dict) and set(e["request"]) == {"price"})
               for e in sent(ws, "PATCH", "/products/", 200))


TASKS = [
    Task("first-request", "Send your first request", "Beginner", 5,
         "List the products: send `GET {{baseUrl}}/products` and get a **200**.",
         "Pick GET, type /products after the base URL and press Send.",
         lambda ws: bool(sent(ws, "GET", "/products", 200))),
    Task("query-params", "Filter with query parameters", "Beginner", 5,
         "List only **books**, sorted by **price, highest first**, using query parameters.",
         "Use the Params tab: category = books and sort = -price.",
         lambda ws: any(e["query"].get("category") == "books" and e["query"].get("sort") == "-price" for e in sent(ws, "GET", "/products", 200))),
    Task("not-found", "Ask for something that doesn't exist", "Beginner", 5,
         "Request a product id that doesn't exist and get a **404** with an error body.",
         "GET /products/ followed by a large id, such as 9999.",
         lambda ws: bool(sent(ws, "GET", "/products/", 404))),
    Task("login", "Log in and get a token", "Beginner", 10,
         "Log in as **ada** (password `Correct-Horse-1`) with a JSON body and get a **200** with a token.",
         'POST /auth/login with body {"username": "ada", "password": "Correct-Horse-1"}. The Body tab sets the JSON content type for you.',
         lambda ws: bool(sent(ws, "POST", "/auth/login", 200))),
    Task("bearer-token", "Call an endpoint with your token", "Intermediate", 10,
         "Fetch `GET /me` using the token from logging in, as a **Bearer** token.",
         "Auth tab → Bearer token, paste the token value (without the word Bearer).",
         lambda ws: bool(sent(ws, "GET", "/me", 200))),
    Task("create-product", "Create a product", "Intermediate", 15,
         "As **admin** (password `Admin-Pass-1`), create a product named **QA Arena Mug** in **kitchen**, price **12.50**, "
         "stock **20**. Check you get **201** and a `Location` header.",
         "Log in as admin first, then POST /products with a Bearer token and a JSON body with name, price, category and stock.",
         _created_mug),
    Task("validation", "Trigger a validation error", "Intermediate", 10,
         "Try to create a product with a **negative price** and get a **400** that names the bad field.",
         "Same request as creating a product, but with price: -5.",
         lambda ws: any("price" in ((e.get("response") or {}).get("fields") or {}) for e in sent(ws, "POST", "/products", 400))),
    Task("partial-update", "Change one field with PATCH", "Intermediate", 10,
         "As admin, change **only the price** of any product with `PATCH` and get a **200**.",
         'PATCH /products/3 with body {"price": 19.99}.',
         _patched_price),
    Task("authorization", "Prove customers can't delete products", "Advanced", 15,
         "Log in as **ada** (a customer) and try `DELETE /products/1`. The API must refuse with **403**, not 401 and not 204.",
         "401 means 'who are you?'; 403 means 'I know who you are, and you can't'. Send ada's token.",
         lambda ws: any(e.get("auth") == "bearer:ada" for e in sent(ws, "DELETE", "/products/", 403))),
    Task("api-key", "Use an API key", "Advanced", 10,
         "Read the sales report at `GET /reports/sales`. It needs the header `X-API-Key: lab-key-123`.",
         "Auth tab → API key, or add the header yourself in Headers.",
         lambda ws: bool(sent(ws, "GET", "/reports/sales", 200))),
    Task("basic-auth", "Use HTTP Basic auth", "Advanced", 10,
         "Read `GET /admin/stats` with **Basic** auth as the admin account.",
         "Auth tab → Basic auth, username admin, password Admin-Pass-1.",
         lambda ws: bool(sent(ws, "GET", "/admin/stats", 200))),
    Task("order-stock", "Place an order and verify stock", "Advanced", 20,
         "As a customer, order **2** of any product that's in stock (**201**), then fetch that product and confirm its stock went down.",
         'POST /orders with {"items": [{"product_id": 3, "quantity": 2}]}, then GET /products/3.',
         _order_then_stock),
]
BY_SLUG = {t.slug: t for t in TASKS}
