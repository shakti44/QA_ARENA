"""ShopLite v2: a release candidate of the practice API with planted bugs, for the API bug hunt.

It's `PracticeAPI` with some behaviour changed. Each planted bug calls `trip(key)` only when a request really
exposes it, and bug reports are matched against those (as in the Web Testing Lab). Bug keys and this file are
server-only.
"""
from .practice_api import COUPONS, PracticeAPI, Reply, error, money

APP = "shoplite-v2"
BASE_URL = "https://v2.api.qa-arena.test"
AREAS = ["Login", "Product list", "Product details", "Create or edit product", "Delete product", "Orders"]


class BuggyAPI(PracticeAPI):
    def __init__(self, trip=lambda bug: None):
        self.trip = trip
        super().__init__()

    def reset(self):
        super().reset()
        self.deleted: set[int] = set()

    # Product list: the second page skips an item, and descending sort is ignored. Deleted products still show.
    def list_products(self, query):
        out = super().list_products(query)
        sort = (query.get("sort") or ["id"])[0]
        items = [p for p in self.products.values() if p["id"] in {i["id"] for i in self._all_matching(query)}]
        if sort.startswith("-"):  # BUG: sorts ascending whatever the prefix
            key = {"id": lambda p: p["id"], "name": lambda p: p["name"].lower(), "price": lambda p: p["price"]}[sort[1:]]
            items.sort(key=key)
            if len({key(p) for p in items}) > 1 and out["total"] > 1:
                self.trip("sort_desc_ignored")
        else:
            items = self._all_matching(query)
        offset, limit = out["offset"], out["limit"]
        start = offset + 1 if offset > 0 else 0  # BUG: off by one after the first page
        page = items[start:start + limit]
        if offset > 0 and offset < len(items) and items[offset:offset + limit] != page:
            self.trip("pagination_skip")
        if any(p["id"] in self.deleted for p in page):
            self.trip("deleted_still_listed")
        return {**out, "items": page}

    def _all_matching(self, query):
        """The list the real API would page through, deleted products included (the planted bug)."""
        items = list(self.products.values()) + [p for p in self.graveyard.values()]
        category = (query.get("category") or [""])[0]
        if category:
            items = [p for p in items if p["category"] == category]
        if (query.get("in_stock") or [""])[0] == "true":
            items = [p for p in items if p["stock"] > 0]
        sort = (query.get("sort") or ["id"])[0].lstrip("-")
        key = {"id": lambda p: p["id"], "name": lambda p: p["name"].lower(), "price": lambda p: p["price"]}[sort]
        return sorted(items, key=key)

    @property
    def graveyard(self) -> dict:
        if not hasattr(self, "_graveyard"):
            self._graveyard = {}
        return self._graveyard

    # Product details: an unknown id crashes with a 500 instead of a 404
    def get_product(self, pid):
        if pid not in self.products:
            self.trip("missing_product_500")
            raise Reply(500, {"error": "internal", "message": f"KeyError: {pid}",
                              "trace": f'File "shoplite/products.py", line 88, in get_product\n    return PRODUCTS[{pid}]'})
        return self.products[pid]

    # Create or edit product: zero and negative prices pass validation; create answers 200 with no Location
    def validate_product(self, data, full):
        price = data.get("price")
        negative = isinstance(price, (int, float)) and not isinstance(price, bool) and price <= 0
        if negative:
            data = {**data, "price": 1}
        clean = super().validate_product(data, full)
        if negative:
            clean["price"] = money(price)
            self.trip("negative_price_accepted")
        return clean

    def create_product(self, h, body):
        status, product, _ = super().create_product(h, body)
        self.trip("create_returns_200")
        return 200, product, {}

    # Delete product: any signed-in customer can delete, and the product stays in the list
    def delete_product(self, h, pid):
        user = self.user(h)
        if user["role"] != "admin":
            self.trip("customer_can_delete")
        self.get_product(pid)
        self.graveyard[pid] = self.products.pop(pid)
        self.deleted.add(pid)
        return 204, None, {}

    # Orders: another customer's order can be read by id, and a coupon only discounts the first line
    def get_order(self, h, oid):
        user = self.user(h)
        order = self.orders.get(oid)
        if not order:
            error(404, "not_found", f"Order {oid} doesn't exist")
        if order["user_id"] != user["id"]:
            self.trip("orders_idor")
        return order

    def create_order(self, h, body):
        status, order, headers = super().create_order(h, body)
        rate = COUPONS.get(self.json_body(h, body).get("coupon"), 0)
        if rate and len(order["items"]) > 1:
            discount = money(order["items"][0]["line_total"] * rate)
            if discount != order["discount"]:
                self.trip("coupon_first_line_only")
            order["discount"] = discount
            order["total"] = money(order["subtotal"] - discount)
        return status, order, headers
