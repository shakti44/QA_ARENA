"""What the lab shows learners about ShopLite (credentials are practice values, public by design)."""
from .practice_api import API_KEY, BASE_URL, CATEGORIES
from .public_apis import PUBLIC_APIS

ENDPOINTS = [
    {"method": "GET", "path": "/health", "auth": "none", "summary": "Is the API up?"},
    {"method": "ANY", "path": "/echo", "auth": "none", "summary": "Returns the method, query, headers and body you sent"},
    {"method": "POST", "path": "/auth/login", "auth": "none", "summary": "Log in with username and password; returns a Bearer token",
     "body": {"username": "ada", "password": "Correct-Horse-1"}},
    {"method": "GET", "path": "/me", "auth": "bearer", "summary": "The logged-in user"},
    {"method": "GET", "path": "/products", "auth": "none", "summary": "List products. Query: category, in_stock=true, sort (id, name, price, -price…), limit (1-50, default 5), offset"},
    {"method": "GET", "path": "/products/{id}", "auth": "none", "summary": "One product"},
    {"method": "POST", "path": "/products", "auth": "bearer (admin)", "summary": "Create a product; 201 with a Location header",
     "body": {"name": "QA Arena Mug", "price": 12.5, "category": "kitchen", "stock": 20}},
    {"method": "PUT", "path": "/products/{id}", "auth": "bearer (admin)", "summary": "Replace every field of a product"},
    {"method": "PATCH", "path": "/products/{id}", "auth": "bearer (admin)", "summary": "Change some fields of a product", "body": {"price": 19.99}},
    {"method": "DELETE", "path": "/products/{id}", "auth": "bearer (admin)", "summary": "Delete a product; 204"},
    {"method": "POST", "path": "/orders", "auth": "bearer", "summary": "Place an order (quantity 1-10; optional coupon WELCOME10)",
     "body": {"items": [{"product_id": 3, "quantity": 2}]}},
    {"method": "GET", "path": "/orders", "auth": "bearer", "summary": "Your orders"},
    {"method": "GET", "path": "/orders/{id}", "auth": "bearer", "summary": "One of your orders (other people's orders are 404)"},
    {"method": "GET", "path": "/reports/sales", "auth": "api key", "summary": "Sales totals; needs X-API-Key"},
    {"method": "GET", "path": "/admin/stats", "auth": "basic (admin)", "summary": "Shop statistics; needs HTTP Basic auth"},
    {"method": "GET", "path": "/slow", "auth": "none", "summary": "Waits ms milliseconds (0-3000, default 800): practise response-time assertions"},
]

INFO = {
    "base_url": BASE_URL,
    "public_apis": [{"host": h, "about": a} for h, a in PUBLIC_APIS.items()],
    "endpoints": ENDPOINTS,
    "accounts": [
        {"username": "ada", "password": "Correct-Horse-1", "role": "customer"},
        {"username": "grace", "password": "Compiler-Queen-2", "role": "customer"},
        {"username": "admin", "password": "Admin-Pass-1", "role": "admin"},
    ],
    "api_key": API_KEY,
    "categories": list(CATEGORIES),
}
