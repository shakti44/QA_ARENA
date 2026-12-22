"""API automation challenges: the learner writes pytest + requests tests against ShopLite (the lab's practice API).

Tests must pass against the real API, then each hidden buggy version of the API (a mutant) is run; score = bugs
caught. In the sandbox a requests adapter answers https://api.qa-arena.test in-process, so there is no network.
"""
from ..lab.automation import PRACTICE_API
from .catalog import PytestChallenge

ALLOW = ["base64", "time", "uuid"]


def _mut(old: str, new: str) -> str:
    assert PRACTICE_API.count(old) == 1, old
    return PRACTICE_API.replace(old, new)


INTRO = """You're testing **ShopLite**, the practice API from the API Testing Lab, at `https://api.qa-arena.test`
(the `base_url` fixture). Write pytest tests using **requests**. Every test starts with a freshly seeded shop.

Your tests must all pass against the real API. **Submit** then runs them against hidden versions of the API, each
with one planted bug; you score for each bug your tests catch. Try requests in the lab first to learn how the API
behaves. You can import `requests`, `pytest`, `base64`, `json`, `time`, `uuid` and standard maths/text modules."""

PRODUCTS = PytestChallenge(
    slug="api-test-product-listing",
    title="Test the product listing",
    difficulty="Beginner",
    category="api",
    summary="GET /products: filters, sorting, paging and a missing product, with requests and pytest.",
    statement=INTRO + """

### What `GET /products` promises

* Returns `{"items": [...], "total": n, "limit": n, "offset": n}` with status **200**.
* `limit` defaults to **5** and must be between **1 and 50**; anything else is a **400**. `offset` skips items.
* `category` (books, kitchen, electronics, stationery) keeps only that category; an unknown category is a **400**.
* `in_stock=true` keeps only products with stock above 0.
* `sort` is `id` (default), `name` or `price`; a leading `-` sorts highest first.
* `GET /products/{id}` returns one product, or **404** if it doesn't exist.

The seeded shop has 8 products: 2 books, 2 kitchen (one with stock 0), 2 electronics, 2 stationery.""",
    module="practice_api",
    reference=PRACTICE_API,
    lab="shoplite",
    allow=ALLOW,
    mutants=[
        ("Default page size is 10, not 5", _mut('self.int_param(query, "limit", 5, 1, 50)', 'self.int_param(query, "limit", 10, 1, 50)')),
        ("Descending sort ignored", _mut('reverse=sort.startswith("-")', "reverse=False")),
        ("Category filter not applied", _mut('items = [p for p in items if p["category"] == category]', "items = items")),
        ("Out-of-stock products kept by in_stock=true", _mut('items = [p for p in items if p["stock"] > 0]', 'items = [p for p in items if p["stock"] >= 0]')),
        ("A missing product returns 400 instead of 404", _mut('error(404, "not_found", f"Product {pid} doesn\'t exist")', 'error(400, "not_found", f"Product {pid} doesn\'t exist")')),
        ("limit above 50 accepted", _mut('self.int_param(query, "limit", 5, 1, 50)', 'self.int_param(query, "limit", 5, 1, 5000)')),
    ],
    starter='''import requests


def test_list_products_returns_200(base_url):
    r = requests.get(f"{base_url}/products")
    assert r.status_code == 200


# Add tests for paging, filters, sorting and a product that doesn't exist.
''',
    model_tests='''import pytest
import requests


def get(base_url, path, **params):
    return requests.get(f"{base_url}{path}", params=params)


def test_default_page_is_five(base_url):
    body = get(base_url, "/products").json()
    assert len(body["items"]) == 5 and body["limit"] == 5 and body["total"] == 8


def test_offset_skips_items(base_url):
    body = get(base_url, "/products", limit=50, offset=6).json()
    assert [p["id"] for p in body["items"]] == [7, 8]


@pytest.mark.parametrize("limit", [0, 51, "abc"])
def test_bad_limit_is_rejected(base_url, limit):
    assert get(base_url, "/products", limit=limit).status_code == 400


def test_category_filter(base_url):
    items = get(base_url, "/products", category="books").json()["items"]
    assert items and all(p["category"] == "books" for p in items)


def test_unknown_category_is_rejected(base_url):
    assert get(base_url, "/products", category="toys").status_code == 400


def test_in_stock_only(base_url):
    items = get(base_url, "/products", in_stock="true", limit=50).json()["items"]
    assert len(items) == 7 and all(p["stock"] > 0 for p in items)


def test_sort_by_price_descending(base_url):
    prices = [p["price"] for p in get(base_url, "/products", sort="-price", limit=50).json()["items"]]
    assert prices == sorted(prices, reverse=True)


def test_missing_product_is_404(base_url):
    r = get(base_url, "/products/9999")
    assert r.status_code == 404 and r.json()["error"] == "not_found"
''',
    xp=30,
)

AUTH = PytestChallenge(
    slug="api-test-auth",
    title="Test login and permissions",
    difficulty="Intermediate",
    category="api",
    summary="Login, Bearer tokens, 401 versus 403, and who may change products.",
    statement=INTRO + """

### What ShopLite promises about security

* `POST /auth/login` with JSON `{"username", "password"}` returns **200** and `{"token": ...}`; wrong credentials are **401**.
* Accounts: `ada` / `Correct-Horse-1` and `grace` / `Compiler-Queen-2` are customers; `admin` / `Admin-Pass-1` is an admin.
* Send the token as `Authorization: Bearer <token>`. `GET /me` returns the logged-in user.
* No token, or an unknown token, is **401**. A valid token without the right role is **403**.
* Creating (`POST /products`) and deleting (`DELETE /products/{id}`) products needs the **admin** role.""",
    module="practice_api",
    reference=PRACTICE_API,
    lab="shoplite",
    allow=ALLOW,
    mutants=[
        ("Any password accepted", _mut('if not user or user["password"] != data["password"]:', "if not user:")),
        ("Customers can create products", _mut('''        self.user(h, "admin")
        clean = self.validate_product(self.json_body(h, body), full=True)''', '''        self.user(h)
        clean = self.validate_product(self.json_body(h, body), full=True)''')),
        ("Customers can delete products", _mut('''        self.user(h, "admin")
        self.get_product(pid)
        del self.products[pid]''', '''        self.user(h)
        self.get_product(pid)
        del self.products[pid]''')),
        ("Wrong role gives 401 instead of 403", _mut('error(403, "forbidden", f"This needs the {role} role")', 'error(401, "forbidden", f"This needs the {role} role")')),
        ("Missing token gives 403 instead of 401", _mut('raise Reply(401, {"error": "unauthorized", "message": "Log in and send', 'raise Reply(403, {"error": "unauthorized", "message": "Log in and send')),
        ("Unknown tokens treated as ada", _mut("username = self.tokens.get(auth[7:].strip())", 'username = self.tokens.get(auth[7:].strip(), "ada")')),
    ],
    starter='''import requests


def login(base_url, username, password):
    return requests.post(f"{base_url}/auth/login", json={"username": username, "password": password})


def test_ada_can_log_in(base_url):
    r = login(base_url, "ada", "Correct-Horse-1")
    assert r.status_code == 200
    assert r.json()["token"]


# Add tests: wrong passwords, missing and fake tokens, and what customers may not do.
''',
    model_tests='''import requests

PRODUCT = {"name": "Test Lamp", "price": 10.0, "category": "electronics", "stock": 1}


def token(base_url, username, password):
    r = requests.post(f"{base_url}/auth/login", json={"username": username, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_wrong_password_is_401(base_url):
    r = requests.post(f"{base_url}/auth/login", json={"username": "ada", "password": "nope"})
    assert r.status_code == 401


def test_me_returns_the_logged_in_user(base_url):
    me = requests.get(f"{base_url}/me", headers=token(base_url, "grace", "Compiler-Queen-2")).json()
    assert me["username"] == "grace"


def test_no_token_is_401(base_url):
    assert requests.get(f"{base_url}/me").status_code == 401


def test_fake_token_is_401(base_url):
    assert requests.get(f"{base_url}/me", headers={"Authorization": "Bearer not-a-real-token"}).status_code == 401


def test_customer_cannot_create_products(base_url):
    r = requests.post(f"{base_url}/products", json=PRODUCT, headers=token(base_url, "ada", "Correct-Horse-1"))
    assert r.status_code == 403


def test_customer_cannot_delete_products(base_url):
    r = requests.delete(f"{base_url}/products/1", headers=token(base_url, "ada", "Correct-Horse-1"))
    assert r.status_code == 403
    assert requests.get(f"{base_url}/products/1").status_code == 200


def test_admin_can_create_products(base_url):
    r = requests.post(f"{base_url}/products", json=PRODUCT, headers=token(base_url, "admin", "Admin-Pass-1"))
    assert r.status_code == 201
''',
    xp=40,
)

ORDERS = PytestChallenge(
    slug="api-test-products-and-orders",
    title="Test product creation and orders",
    difficulty="Advanced",
    category="api",
    summary="Validation, conflicts, Location headers, stock and money: a full CRUD and order flow.",
    statement=INTRO + """

### What ShopLite promises

**Products** (admin only; log in as `admin` / `Admin-Pass-1`):
* `POST /products` with `name` (1-80 chars), `price` (above 0, at most 10000, 2 decimals), `category` and
  `stock` (0 or more) returns **201**, the product, and a `Location: /products/{id}` header.
* Invalid fields are a **400** with `fields` naming each bad field. A name that already exists, **ignoring case**, is a **409**.

**Orders** (any logged-in user; customers `ada` / `Correct-Horse-1`, `grace` / `Compiler-Queen-2`):
* `POST /orders` with `{"items": [{"product_id", "quantity"}], "coupon": optional}` returns **201** with
  `subtotal`, `discount` and `total`, and reduces each product's stock.
* Ordering more than the stock left is a **409** (`out_of_stock`). Ordering exactly the stock left is fine.
* Coupon `WELCOME10` takes **10%** off the subtotal.
* `GET /orders/{id}` returns your own order; someone else's order is a **404**.""",
    module="practice_api",
    reference=PRACTICE_API,
    lab="shoplite",
    allow=ALLOW,
    min_tests=4,
    mutants=[
        ("No Location header on create", _mut('return 201, self.products[pid], {"Location": f"/products/{pid}"}', "return 201, self.products[pid], {}")),
        ("Create returns 200 instead of 201", _mut('return 201, self.products[pid], {"Location": f"/products/{pid}"}', 'return 200, self.products[pid], {"Location": f"/products/{pid}"}')),
        ("Duplicate check is case-sensitive", _mut('p["name"].lower() == name.lower()', 'p["name"] == name')),
        ("A price of 0 accepted", _mut("not 0 < price <= 10_000", "not 0 <= price <= 10_000")),
        ("Stock not reduced by orders", _mut('p["stock"] -= qty', 'p["stock"] -= 0')),
        ("One more than the stock can be ordered", _mut('if self.products[pid]["stock"] < qty:', 'if self.products[pid]["stock"] < qty - 1:')),
        ("WELCOME10 takes 1% off", _mut('COUPONS = {"WELCOME10": 0.10}', 'COUPONS = {"WELCOME10": 0.01}')),
        ("Anyone can read any order", _mut('if not order or order["user_id"] != user["id"]:', "if not order:")),
    ],
    starter='''import requests


def auth(base_url, username, password):
    r = requests.post(f"{base_url}/auth/login", json={"username": username, "password": password})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_admin_creates_a_product(base_url):
    product = {"name": "Desk Lamp", "price": 19.99, "category": "electronics", "stock": 4}
    r = requests.post(f"{base_url}/products", json=product, headers=auth(base_url, "admin", "Admin-Pass-1"))
    assert r.status_code == 201


# Add tests: Location header, validation, duplicates, stock, coupons and other people's orders.
''',
    model_tests='''import pytest
import requests


def auth(base_url, username, password):
    r = requests.post(f"{base_url}/auth/login", json={"username": username, "password": password})
    return {"Authorization": f"Bearer {r.json()['token']}"}


@pytest.fixture
def admin(base_url):
    return auth(base_url, "admin", "Admin-Pass-1")


@pytest.fixture
def ada(base_url):
    return auth(base_url, "ada", "Correct-Horse-1")


def create(base_url, admin, **fields):
    product = {"name": "Desk Lamp", "price": 19.99, "category": "electronics", "stock": 4, **fields}
    return requests.post(f"{base_url}/products", json=product, headers=admin)


def test_create_returns_201_and_location(base_url, admin):
    r = create(base_url, admin)
    assert r.status_code == 201
    assert r.headers["Location"] == f"/products/{r.json()['id']}"
    assert requests.get(base_url + r.headers["Location"]).json()["name"] == "Desk Lamp"


@pytest.mark.parametrize("price", [0, -1, 10_000.01, 1.234])
def test_bad_price_is_rejected(base_url, admin, price):
    r = create(base_url, admin, price=price)
    assert r.status_code == 400 and "price" in r.json()["fields"]


def test_duplicate_name_ignores_case(base_url, admin):
    assert create(base_url, admin, name="travel mug").status_code == 409


def order(base_url, who, product_id, quantity, **extra):
    return requests.post(f"{base_url}/orders", json={"items": [{"product_id": product_id, "quantity": quantity}], **extra}, headers=who)


def test_order_reduces_stock(base_url, ada):
    before = requests.get(f"{base_url}/products/3").json()["stock"]
    assert order(base_url, ada, 3, 2).status_code == 201
    assert requests.get(f"{base_url}/products/3").json()["stock"] == before - 2


def test_ordering_exact_stock_works_but_one_more_fails(base_url, ada):
    stock = requests.get(f"{base_url}/products/6").json()["stock"]
    assert order(base_url, ada, 6, stock + 1).status_code == 409
    assert order(base_url, ada, 6, stock).status_code == 201


def test_welcome10_takes_ten_percent(base_url, ada):
    body = order(base_url, ada, 1, 2, coupon="WELCOME10").json()
    assert body["subtotal"] == 49.98 and body["discount"] == 5.0 and body["total"] == 44.98


def test_other_peoples_orders_are_hidden(base_url, ada):
    oid = order(base_url, ada, 3, 1).json()["id"]
    grace = auth(base_url, "grace", "Compiler-Queen-2")
    assert requests.get(f"{base_url}/orders/{oid}", headers=grace).status_code == 404
    assert requests.get(f"{base_url}/orders/{oid}", headers=ada).status_code == 200
''',
    xp=60,
)

ALL = [PRODUCTS, AUTH, ORDERS]
