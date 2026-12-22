"""ShopLite: the practice API for the API Testing Lab.

Standard library only, and no network: the lab's request builder calls `PracticeAPI.handle` in-process, and in
the sandbox a `requests` adapter does the same, so learners use real HTTP semantics without real sockets.
Planted-bug versions for automation challenges are made by editing this source (see lab/automation.py).
"""
import base64
import json
import re
import secrets
import time
from urllib.parse import parse_qs

BASE_URL = "https://api.qa-arena.test"
API_KEY = "lab-key-123"
USERS = {
    "ada": {"id": 1, "username": "ada", "password": "Correct-Horse-1", "name": "Ada Lovelace", "role": "customer"},
    "grace": {"id": 2, "username": "grace", "password": "Compiler-Queen-2", "name": "Grace Hopper", "role": "customer"},
    "admin": {"id": 3, "username": "admin", "password": "Admin-Pass-1", "name": "Shop Admin", "role": "admin"},
}
CATEGORIES = ("books", "kitchen", "electronics", "stationery")
PRODUCTS = [
    ("Testing Without Tears", "books", 24.99, 12),
    ("Exploratory Testing Field Guide", "books", 31.5, 5),
    ("Travel Mug", "kitchen", 12.0, 40),
    ("Bug Squasher Coaster Set", "kitchen", 8.75, 0),
    ("USB-C Test Hub", "electronics", 49.0, 7),
    ("Noise-Cancelling Headphones", "electronics", 129.99, 3),
    ("Sticky Notes (Pack of 6)", "stationery", 4.5, 100),
    ("Whiteboard Markers", "stationery", 6.25, 25),
]
COUPONS = {"WELCOME10": 0.10}
REASONS = {200: "OK", 201: "Created", 204: "No Content", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden",
           404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 415: "Unsupported Media Type", 422: "Unprocessable Content"}


class Reply(Exception):
    def __init__(self, status: int, body=None, headers: dict | None = None):
        self.status, self.body, self.headers = status, body, headers or {}


def error(status: int, code: str, message: str, **extra):
    raise Reply(status, {"error": code, "message": message, **extra})


def money(value) -> float:
    return round(float(value) + 1e-9, 2)


class PracticeAPI:
    def __init__(self):
        self.reset()

    def reset(self):
        self.products = {i: {"id": i, "name": n, "category": c, "price": p, "stock": s}
                         for i, (n, c, p, s) in enumerate(PRODUCTS, start=1)}
        self.next_product = len(PRODUCTS) + 1
        self.orders: dict[int, dict] = {}
        self.next_order = 1001
        self.tokens: dict[str, str] = {}

    # ── entry point ─────────────────────────────────────────────
    def handle(self, method: str, path: str, query: dict, headers: dict, body: bytes):
        """Returns (status, headers, body bytes). `query` maps names to lists of values."""
        h = {k.lower(): v for k, v in headers.items()}
        request_id = h.get("x-request-id") or secrets.token_hex(8)
        out = {"X-Request-Id": request_id}
        try:
            result = self._route(method.upper(), path.rstrip("/") or "/", query, h, body)
            status, payload, extra = (result if isinstance(result, tuple) else (200, result, {}))
            out.update(extra)
        except Reply as r:
            status, payload = r.status, r.body
            out.update(r.headers)
        if payload is None:
            return status, out, b""
        out["Content-Type"] = "application/json"
        return status, out, json.dumps(payload).encode()

    def _route(self, method, path, query, h, body):
        routes = [
            (r"/health", {"GET": lambda: {"status": "ok"}}),
            (r"/echo", None),
            (r"/auth/login", {"POST": lambda: self.login(body, h)}),
            (r"/me", {"GET": lambda: self.me(h)}),
            (r"/products", {"GET": lambda: self.list_products(query), "POST": lambda: self.create_product(h, body)}),
            (r"/products/(\d+)", {"GET": lambda i: self.get_product(i), "PUT": lambda i: self.update_product(h, body, i, full=True),
                                  "PATCH": lambda i: self.update_product(h, body, i, full=False), "DELETE": lambda i: self.delete_product(h, i)}),
            (r"/orders", {"GET": lambda: self.list_orders(h), "POST": lambda: self.create_order(h, body)}),
            (r"/orders/(\d+)", {"GET": lambda i: self.get_order(h, i)}),
            (r"/reports/sales", {"GET": lambda: self.sales_report(h)}),
            (r"/admin/stats", {"GET": lambda: self.admin_stats(h)}),
            (r"/slow", {"GET": lambda: self.slow(query)}),
        ]
        for pattern, methods in routes:
            m = re.fullmatch(pattern, path)
            if not m:
                continue
            if methods is None:
                return self.echo(method, path, query, h, body)
            if method not in methods:
                raise Reply(405, {"error": "method_not_allowed", "message": f"{method} isn't supported on {path}"},
                            {"Allow": ", ".join(methods)})
            return methods[method](*[int(g) for g in m.groups()])
        error(404, "not_found", f"No route for {path}")

    # ── helpers ─────────────────────────────────────────────────
    def json_body(self, h, body):
        if not h.get("content-type", "").startswith("application/json"):
            error(415, "unsupported_media_type", "Send a JSON body with Content-Type: application/json")
        try:
            data = json.loads(body or b"null")
        except ValueError:
            error(400, "invalid_json", "The body isn't valid JSON")
        if not isinstance(data, dict):
            error(400, "invalid_json", "The body must be a JSON object")
        return data

    def user(self, h, role=None):
        auth = h.get("authorization", "")
        if not auth.startswith("Bearer "):
            raise Reply(401, {"error": "unauthorized", "message": "Log in and send Authorization: Bearer <token>"},
                        {"WWW-Authenticate": "Bearer"})
        username = self.tokens.get(auth[7:].strip())
        if not username:
            raise Reply(401, {"error": "invalid_token", "message": "The token is unknown or expired"}, {"WWW-Authenticate": "Bearer"})
        user = USERS[username]
        if role and user["role"] != role:
            error(403, "forbidden", f"This needs the {role} role")
        return user

    @staticmethod
    def int_param(query, name, default, low, high):
        raw = (query.get(name) or [None])[0]
        if raw in (None, ""):
            return default
        try:
            value = int(raw)
        except ValueError:
            error(400, "validation", f"{name} must be a whole number")
        if not low <= value <= high:
            error(400, "validation", f"{name} must be between {low} and {high}")
        return value

    # ── endpoints ───────────────────────────────────────────────
    def echo(self, method, path, query, h, body):
        try:
            parsed = json.loads(body) if body else None
        except ValueError:
            parsed = body.decode("utf-8", "replace")
        return {"method": method, "path": path, "query": {k: v if len(v) > 1 else v[0] for k, v in query.items()},
                "headers": {k: v for k, v in sorted(h.items())}, "body": parsed}

    def login(self, body, h):
        data = self.json_body(h, body)
        missing = [f for f in ("username", "password") if not data.get(f)]
        if missing:
            error(400, "validation", "username and password are required", fields={f: "required" for f in missing})
        user = USERS.get(str(data["username"]))
        if not user or user["password"] != data["password"]:
            error(401, "invalid_credentials", "Username or password is incorrect")
        token = secrets.token_urlsafe(18)
        self.tokens[token] = user["username"]
        return {"token": token, "token_type": "Bearer", "expires_in": 3600}

    def me(self, h):
        u = self.user(h)
        return {k: u[k] for k in ("id", "username", "name", "role")}

    def list_products(self, query):
        items = list(self.products.values())
        category = (query.get("category") or [""])[0]
        if category:
            if category not in CATEGORIES:
                error(400, "validation", f"category must be one of {', '.join(CATEGORIES)}")
            items = [p for p in items if p["category"] == category]
        if (query.get("in_stock") or [""])[0] == "true":
            items = [p for p in items if p["stock"] > 0]
        sort = (query.get("sort") or ["id"])[0]
        keys = {"id": lambda p: p["id"], "name": lambda p: p["name"].lower(), "price": lambda p: p["price"]}
        if sort.lstrip("-") not in keys:
            error(400, "validation", "sort must be id, name or price (prefix - for descending)")
        items.sort(key=keys[sort.lstrip("-")], reverse=sort.startswith("-"))
        limit = self.int_param(query, "limit", 5, 1, 50)
        offset = self.int_param(query, "offset", 0, 0, 10_000)
        return {"items": items[offset:offset + limit], "total": len(items), "limit": limit, "offset": offset}

    def get_product(self, pid):
        if pid not in self.products:
            error(404, "not_found", f"Product {pid} doesn't exist")
        return self.products[pid]

    def validate_product(self, data, full):
        fields, clean = {}, {}
        if full or "name" in data:
            name = data.get("name")
            if not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
                fields["name"] = "required, 1 to 80 characters"
            else:
                clean["name"] = name.strip()
        if full or "price" in data:
            price = data.get("price")
            if isinstance(price, bool) or not isinstance(price, (int, float)) or not 0 < price <= 10_000 or round(price, 2) != price:
                fields["price"] = "a number above 0 and at most 10000, with at most 2 decimals"
            else:
                clean["price"] = money(price)
        if full or "category" in data:
            if data.get("category") not in CATEGORIES:
                fields["category"] = f"one of {', '.join(CATEGORIES)}"
            else:
                clean["category"] = data["category"]
        if full or "stock" in data:
            stock = data.get("stock")
            if isinstance(stock, bool) or not isinstance(stock, int) or stock < 0:
                fields["stock"] = "a whole number, 0 or more"
            else:
                clean["stock"] = stock
        unknown = set(data) - {"name", "price", "category", "stock"}
        for f in sorted(unknown):
            fields[f] = "unknown field"
        if fields:
            error(400, "validation", "Some fields are invalid", fields=fields)
        return clean

    def name_taken(self, name, except_id=None):
        return any(p["name"].lower() == name.lower() and p["id"] != except_id for p in self.products.values())

    def create_product(self, h, body):
        self.user(h, "admin")
        clean = self.validate_product(self.json_body(h, body), full=True)
        if self.name_taken(clean["name"]):
            error(409, "conflict", "A product with that name already exists")
        pid = self.next_product
        self.next_product += 1
        self.products[pid] = {"id": pid, **clean}
        return 201, self.products[pid], {"Location": f"/products/{pid}"}

    def update_product(self, h, body, pid, full):
        self.user(h, "admin")
        product = self.get_product(pid)
        clean = self.validate_product(self.json_body(h, body), full=full)
        if "name" in clean and self.name_taken(clean["name"], pid):
            error(409, "conflict", "A product with that name already exists")
        product.update(clean)
        return product

    def delete_product(self, h, pid):
        self.user(h, "admin")
        self.get_product(pid)
        del self.products[pid]
        return 204, None, {}

    def create_order(self, h, body):
        user = self.user(h)
        data = self.json_body(h, body)
        items = data.get("items")
        if not isinstance(items, list) or not items:
            error(400, "validation", "items must be a non-empty list")
        lines, wanted = [], {}
        for n, item in enumerate(items):
            if not isinstance(item, dict):
                error(400, "validation", f"items[{n}] must be an object")
            pid, qty = item.get("product_id"), item.get("quantity")
            if pid not in self.products:
                error(400, "validation", f"items[{n}].product_id doesn't exist")
            if isinstance(qty, bool) or not isinstance(qty, int) or not 1 <= qty <= 10:
                error(400, "validation", f"items[{n}].quantity must be a whole number from 1 to 10")
            wanted[pid] = wanted.get(pid, 0) + qty
        for pid, qty in wanted.items():
            if self.products[pid]["stock"] < qty:
                error(409, "out_of_stock", f"Only {self.products[pid]['stock']} of product {pid} left", product_id=pid)
        coupon = data.get("coupon")
        if coupon is not None and coupon not in COUPONS:
            error(400, "validation", "Unknown coupon")
        for pid, qty in wanted.items():
            p = self.products[pid]
            p["stock"] -= qty
            lines.append({"product_id": pid, "name": p["name"], "quantity": qty, "unit_price": p["price"], "line_total": money(p["price"] * qty)})
        subtotal = money(sum(line["line_total"] for line in lines))
        discount = money(subtotal * COUPONS.get(coupon, 0))
        order = {"id": self.next_order, "user_id": user["id"], "items": lines, "subtotal": subtotal, "discount": discount,
                 "total": money(subtotal - discount), "status": "placed"}
        self.orders[order["id"]] = order
        self.next_order += 1
        return 201, order, {"Location": f"/orders/{order['id']}"}

    def list_orders(self, h):
        user = self.user(h)
        return {"items": [o for o in self.orders.values() if o["user_id"] == user["id"]]}

    def get_order(self, h, oid):
        user = self.user(h)
        order = self.orders.get(oid)
        if not order or order["user_id"] != user["id"]:  # someone else's order looks the same as a missing one
            error(404, "not_found", f"Order {oid} doesn't exist")
        return order

    def sales_report(self, h):
        if h.get("x-api-key") != API_KEY:
            error(401, "invalid_api_key", "Send a valid X-API-Key header")
        return {"orders": len(self.orders), "revenue": money(sum(o["total"] for o in self.orders.values())),
                "units": sum(i["quantity"] for o in self.orders.values() for i in o["items"])}

    def admin_stats(self, h):
        auth = h.get("authorization", "")
        try:
            user, _, pw = base64.b64decode(auth[6:]).decode().partition(":") if auth.startswith("Basic ") else ("", "", "")
        except ValueError:
            user, pw = "", ""
        account = USERS.get(user)
        if not account or account["password"] != pw:
            raise Reply(401, {"error": "unauthorized", "message": "Use HTTP Basic auth with an admin account"},
                        {"WWW-Authenticate": 'Basic realm="ShopLite admin"'})
        if account["role"] != "admin":
            error(403, "forbidden", "This needs the admin role")
        return {"products": len(self.products), "orders": len(self.orders), "low_stock": sorted(p["id"] for p in self.products.values() if p["stock"] < 5)}

    def slow(self, query):
        ms = self.int_param(query, "ms", 800, 0, 3000)
        time.sleep(ms / 1000)
        return {"waited_ms": ms}


def split_query(qs: str) -> dict:
    return parse_qs(qs, keep_blank_values=True)
