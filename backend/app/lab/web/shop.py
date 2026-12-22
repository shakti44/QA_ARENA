"""ShopLite store: product list, search, cart, coupon and checkout, with planted bugs."""
from dataclasses import dataclass, field
from decimal import ROUND_HALF_UP, Decimal
from urllib.parse import quote

from .core import Page, e, layout, money, redirect

APP = "shop"
BRAND, COLOR = "ShopLite", "#0f766e"
AREAS = ["Product list", "Search", "Cart", "Checkout", "Order confirmation"]
SHIPPING = Decimal("4.99")
FREE_FROM = Decimal("50.00")
COUPON = "SAVE10"
PRODUCTS = {
    1: ("Travel Mug", Decimal("12.50"), 20),
    2: ("Testing Without Tears (book)", Decimal("24.99"), 8),
    3: ("Bug Squasher Coaster Set", Decimal("8.75"), 0),
    4: ("USB-C Test Hub", Decimal("49.00"), 5),
    5: ("Sticky Notes, pack of 6", Decimal("4.50"), 100),
    6: ("Noise-Cancelling Headphones", Decimal("129.99"), 3),
}


def cents(x: Decimal) -> Decimal:
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


@dataclass
class State:
    cart: dict = field(default_factory=dict)  # product id -> quantity
    coupons: int = 0  # times SAVE10 was applied
    orders: dict = field(default_factory=dict)
    next_order: int = 5001


def totals(ws, state: State) -> dict:
    subtotal = cents(sum((PRODUCTS[p][1] * q for p, q in state.cart.items()), Decimal(0)))
    discount = cents(subtotal * Decimal("0.10") * state.coupons)  # BUG: applying the coupon again stacks it
    if subtotal > FREE_FROM or not state.cart:  # BUG: exactly 50.00 still pays shipping
        shipping = Decimal(0)
    else:
        shipping = SHIPPING
        if subtotal == FREE_FROM:
            ws.trip(APP, "free_shipping_boundary")
    return {"subtotal": subtotal, "discount": discount, "shipping": shipping, "total": cents(subtotal - discount + shipping)}


def _summary(t: dict) -> str:
    rows = [("Subtotal", t["subtotal"]), ("Discount", -t["discount"]), ("Shipping", t["shipping"])]
    body = "".join(f'<tr><td>{k}</td><td class="num">{money(v)}</td></tr>' for k, v in rows)
    return f'<table>{body}<tr><th>Total</th><th class="num" data-testid="total">{money(t["total"])}</th></tr></table>'


def handle(ws, state: State, method: str, path: str, form: dict, query: dict, base: str) -> Page:
    count = sum(state.cart.values())

    def page(title, body, p, **kw):
        return Page(body=layout(app=APP, brand=BRAND, color=COLOR, title=title, path=p, base=base, body=body,
                                nav=[("/", "Products"), ("/cart", f"Cart ({count})")], **kw))

    def grid(items):
        cards = []
        for pid, (name, price, stock) in items:
            stock_note = '<span class="tag">Out of stock</span>' if stock == 0 else f'<span class="muted">{stock} in stock</span>'
            cards.append(f"""<div class="card"><b>{e(name)}</b><div style="font-size:18px;margin:6px 0">{money(price)}</div>{stock_note}
<form method="post" action="{base}/cart/add" style="margin-top:10px"><input type="hidden" name="id" value="{pid}"><button type="submit">Add to cart</button></form></div>""")
        return f'<div class="grid">{"".join(cards)}</div>' if cards else '<p class="muted">No products found.</p>'

    search_box = f"""<form class="row" method="get" action="{base}/search" style="margin-bottom:16px"><input name="q" placeholder="Search products" aria-label="Search products" value="{{q}}"><button type="submit">Search</button></form>"""

    if path == "/" and method == "GET":
        flash = (query.get("added") or [None])[0]
        return page("Products", search_box.replace("{q}", "") + "<h1>All products</h1>" + grid(PRODUCTS.items()), "/",
                    flash=f"Added {flash} to your cart." if flash else None, flash_kind="success")

    if path == "/search" and method == "GET":
        q = (query.get("q") or [""])[0].strip()
        found = [(p, v) for p, v in PRODUCTS.items() if q in v[0]]  # BUG: case-sensitive match
        expected = [(p, v) for p, v in PRODUCTS.items() if q.lower() in v[0].lower()]
        if q and len(found) != len(expected):
            ws.trip(APP, "search_case")
        body = search_box.replace("{q}", e(q)) + f"<h1>Results for “{e(q)}”</h1>" + grid(found)
        return page("Search", body, "/search")

    if path == "/cart/add" and method == "POST":
        try:
            pid = int(form.get("id", ""))
        except ValueError:
            return redirect("/")
        if pid not in PRODUCTS:
            return redirect("/")
        if PRODUCTS[pid][2] == 0:  # BUG: out-of-stock products can still be added
            ws.trip(APP, "out_of_stock")
        state.cart[pid] = min(10, state.cart.get(pid, 0) + 1)
        return redirect(f"/?added={quote(PRODUCTS[pid][0])}")

    if path == "/cart" and method == "GET":
        msg = (query.get("msg") or [None])[0]
        kind = (query.get("kind") or ["info"])[0]
        if not state.cart:
            return page("Cart", f'<h1>Your cart</h1><div class="card">Your cart is empty. <a href="{base}/">Browse products</a></div>', "/cart",
                        flash=msg, flash_kind=kind)
        rows = []
        for pid, qty in state.cart.items():
            name, price, _ = PRODUCTS[pid]
            rows.append(f"""<tr><td>{e(name)}</td><td class="num">{money(price)}</td>
<td><form class="row" method="post" action="{base}/cart/update"><input type="hidden" name="id" value="{pid}">
<input name="qty" value="{qty}" aria-label="Quantity for {e(name)}" style="width:70px"><button class="secondary" type="submit">Update</button></form></td>
<td class="num">{money(cents(price * qty))}</td>
<td><form method="post" action="{base}/cart/remove"><input type="hidden" name="id" value="{pid}"><button class="secondary" type="submit">Remove</button></form></td></tr>""")
        t = totals(ws, state)
        body = f"""<h1>Your cart</h1><div class="card"><table><tr><th>Product</th><th class="num">Price</th><th>Quantity</th><th class="num">Line total</th><th></th></tr>{"".join(rows)}</table>
<p class="muted">Quantity 1 to 10 per product. Free shipping on orders of {money(FREE_FROM)} or more.</p></div>
<div class="card"><form class="row" method="post" action="{base}/cart/coupon"><input name="code" placeholder="Coupon code" aria-label="Coupon code" style="max-width:200px"><button class="secondary" type="submit">Apply</button></form></div>
<div class="card">{_summary(t)}<p><a class="btn" href="{base}/checkout">Checkout</a></p></div>"""
        return page("Cart", body, "/cart", flash=msg, flash_kind=kind)

    if path == "/cart/update" and method == "POST":
        try:
            pid, qty = int(form.get("id", "")), int(form.get("qty", "").strip())
        except ValueError:
            return redirect("/cart?msg=" + quote("Quantity must be a whole number.") + "&kind=error")
        if pid in state.cart:
            if qty > 10:  # BUG: only the upper limit is checked
                return redirect("/cart?msg=" + quote("You can buy at most 10 of each product.") + "&kind=error")
            if qty < 1:
                ws.trip(APP, "qty_below_one")
            state.cart[pid] = qty
        return redirect("/cart?msg=" + quote("Cart updated.") + "&kind=success")

    if path == "/cart/remove" and method == "POST":
        try:
            state.cart.pop(int(form.get("id", "")), None)
        except ValueError:
            pass
        if not state.cart:
            state.coupons = 0
        return redirect("/cart")

    if path == "/cart/coupon" and method == "POST":
        code = (form.get("code") or "").strip()
        if code != COUPON:
            return redirect("/cart?msg=" + quote("That coupon code isn't valid.") + "&kind=error")
        state.coupons += 1
        if state.coupons >= 2:
            ws.trip(APP, "coupon_stacks")
        return redirect("/cart?msg=" + quote(f"Coupon {COUPON} applied: 10% off.") + "&kind=success")

    if path == "/checkout":
        if not state.cart:
            return redirect("/cart")
        t = totals(ws, state)
        v = {k: (form.get(k) or "").strip() for k in ("name", "address", "postcode")}
        errors = {}
        if method == "POST":
            if not v["name"]:
                errors["name"] = "Enter your name."
            if not v["address"]:
                errors["address"] = "Enter your address."
            if not v["postcode"]:  # BUG: postcode is never required
                ws.trip(APP, "postcode_optional")
            if not errors:
                oid = state.next_order
                state.next_order += 1
                paid = cents(t["subtotal"] + t["shipping"])  # BUG: confirmation ignores the discount
                if t["discount"] > 0:
                    ws.trip(APP, "confirmation_total")
                state.orders[oid] = {"name": v["name"], "items": dict(state.cart), "paid": paid}
                state.cart, state.coupons = {}, 0
                return redirect(f"/order/{oid}")

        def f(name, label):
            err = f'<div class="error">{e(errors[name])}</div>' if name in errors else ""
            return f'<label for="{name}">{label}</label><input id="{name}" name="{name}" value="{e(v[name])}">{err}'
        body = f"""<h1>Checkout</h1><div class="card"><form method="post" action="{base}/checkout" novalidate>
{f("name", "Full name")}{f("address", "Address")}{f("postcode", "Postcode")}
<p class="muted">All fields are required.</p><p><button type="submit">Place order</button></p></form></div>
<div class="card"><h2 style="font-size:16px;margin-top:0">Order summary</h2>{_summary(t)}</div>"""
        return page("Checkout", body, "/checkout", flash="Please fix the highlighted fields." if errors else None, flash_kind="error")

    if path.startswith("/order/") and method == "GET":
        try:
            order = state.orders.get(int(path.split("/")[2]))
        except ValueError:
            order = None
        if not order:
            return redirect("/")
        oid = path.split("/")[2]
        lines = "".join(f"<li>{q} × {e(PRODUCTS[p][0])}</li>" for p, q in order["items"].items())
        body = f"""<div class="card"><h1>Thank you, {e(order["name"])}!</h1><p>Order <b>#{oid}</b> is confirmed.</p><ul>{lines}</ul>
<p style="font-size:18px">Total paid: <b data-testid="paid">{money(order["paid"])}</b></p><p><a class="btn" href="{base}/">Continue shopping</a></p></div>"""
        return page("Order confirmed", body, "/order", flash="Order placed.", flash_kind="success")

    return page("Not found", '<div class="card"><h1>Page not found</h1></div>', path)
