"""QuickBite: a food-delivery app on a simulated phone, with planted mobile bugs.

Device state (platform, orientation, network, background, permissions) lives on the server, so bugs that depend
on it (rotation, permissions, offline, resume) are recorded only when they really happen (`ws.trip`).
"""
from dataclasses import dataclass, field
from decimal import Decimal

try:
    from .ui import N
except ImportError:  # inside the sandbox the files sit side by side
    from mobile_ui import N

APP = "quickbite"
AREAS = ["Login", "Home", "Restaurant", "Cart", "Checkout", "Order tracking", "Settings"]
ACCOUNT = ("alex@quickbite.test", "Bite-1234")
FEE = Decimal("2.99")
RESTAURANTS = {
    1: ("Pizza Planet", "Pizza · 25 min", {11: ("Margherita", Decimal("9.50")), 12: ("Pepperoni", Decimal("11.00"))}),
    2: ("Green Bowl", "Healthy · 20 min", {21: ("Falafel bowl", Decimal("8.75")), 22: ("Mango smoothie", Decimal("4.25"))}),
    3: ("Sushi Go", "Japanese · 35 min", {31: ("Salmon roll", Decimal("7.90")), 32: ("Miso soup", Decimal("2.50"))}),
}
ITEMS = {iid: (name, price, rid) for rid, (_, _, menu) in RESTAURANTS.items() for iid, (name, price) in menu.items()}


@dataclass
class State:
    platform: str = "android"
    orientation: str = "portrait"
    online: bool = True
    backgrounded: bool = False
    logged_in: bool = False
    stack: list = field(default_factory=lambda: [("login", {})])
    dialog: str | None = None  # "notifications" | "location"
    perms: dict = field(default_factory=dict)  # notifications/location -> "granted" | "denied"
    notif_setting: bool = True  # the app's own switch
    cart: dict = field(default_factory=dict)
    orders: list = field(default_factory=list)
    next_order: int = 7001
    flash: str | None = None
    error: str | None = None
    draft: dict = field(default_factory=lambda: {"address": "", "phone": ""})
    query: str = ""

    @property
    def top(self):
        return self.stack[-1]


def money(x: Decimal) -> str:
    return f"£{x:.2f}"


def cart_totals(state: State) -> tuple[Decimal, Decimal]:
    sub = sum((ITEMS[i][1] * q for i, q in state.cart.items()), Decimal(0))
    return sub, (sub + FEE if state.cart else Decimal(0))


# ── screens ──────────────────────────────────────────────────────────────────

def back_button(label: str) -> N:
    return N("button", id="nav_back_button", text=f"‹ {label}", desc="Navigate up", action="back", params={"style": "ghost"})


def screen(ws, state: State) -> tuple[N, str]:
    """The element tree of the current screen, and its title."""
    name, params = state.top
    flash = [N("banner", id="snackbar_text", text=state.flash)] if state.flash else []
    error = [N("banner", id="error_text", text=state.error)] if state.error else []
    offline = [] if state.online else [N("banner", id="offline_banner", text="You're offline. Some things won't work until you reconnect.")]

    if name == "login":
        return N("screen", id="login_screen", children=[
            N("header", id="title", text="Welcome to QuickBite"), *error,
            N("form", id="login_form", action="login", children=[
                N("input", id="email_input", name="email", text="Email", keyboard="email", placeholder="you@example.com", desc="Email"),
                N("input", id="password_input", name="password", text="Password", secure=True, desc="Password"),
                N("button", id="sign_in_button", text="Sign in"),
            ]),
            N("text", id="demo_hint", text=f"Practice account: {ACCOUNT[0]} / {ACCOUNT[1]}", desc="Practice account"),
        ]), "Sign in"

    if name == "home":
        if state.perms.get("location") == "denied":
            # BUG: denying location leaves the home screen broken instead of asking for an address
            ws.trip(APP, "location_denied")
            return N("screen", id="home_screen", children=[
                N("header", id="title", text="Something went wrong"),
                N("text", id="error_message", text="We couldn't load restaurants near you."),
                N("button", id="retry_button", text="Try again", action="retry"),
            ]), "Home"
        where = "Current location" if state.perms.get("location") == "granted" else "Choose a delivery address"
        q = state.query.lower()
        rows = [N("item", id="restaurant_card", desc=f"Restaurant: {r[0]}", href=f"/go/restaurant?id={rid}", children=[
                    N("text", id="restaurant_name", text=r[0]), N("text", id="restaurant_meta", text=r[1])])
                for rid, r in RESTAURANTS.items() if q in r[0].lower()]
        return N("screen", id="home_screen", children=[
            N("header", id="title", text="Restaurants near you"), *offline, *flash,
            N("text", id="delivery_address", text=f"Delivering to: {where}"),
            N("form", id="search_form", action="search", children=[
                N("input", id="search_input", name="q", text="Search", value=state.query, placeholder="Search restaurants", desc="Search restaurants"),
                N("button", id="search_button", text="Search")]),
            N("list", id="restaurant_list", children=rows or [N("text", id="empty_text", text="No restaurants match your search.")]),
        ]), "Home"

    if name == "restaurant":
        rid = int(params.get("id", 1))
        rname, meta, menu = RESTAURANTS[rid]
        items = [N("item", id="menu_item", desc=f"Menu item: {n}", children=[
                    N("text", id="item_name", text=n), N("text", id="item_price", text=money(p)),
                    N("button", id="add_to_cart_button", text="Add", desc=f"Add {n}", action="add", params={"item": iid})])
                 for iid, (n, p) in menu.items()]
        return N("screen", id="restaurant_screen", children=[
            back_button("Restaurants"), N("header", id="title", text=rname), N("image", id="restaurant_image", text=rname, desc=f"{rname} photo"),
            N("text", id="restaurant_meta", text=meta), *flash, N("list", id="menu_list", children=items)]), rname

    if name == "cart":
        if not state.cart:
            return N("screen", id="cart_screen", children=[N("header", id="title", text="Your cart"), *flash,
                                                         N("text", id="empty_cart_text", text="Your cart is empty.")]), "Cart"
        sub, total = cart_totals(state)
        lines = [N("item", id="cart_line", desc=f"Cart line: {ITEMS[i][0]}", children=[
                    N("text", id="cart_line_text", text=f"{q} × {ITEMS[i][0]}  {money(ITEMS[i][1] * q)}"),
                    N("button", id="decrease_button", text="−", desc=f"Remove one {ITEMS[i][0]}", action="dec", params={"item": i}),
                    N("button", id="increase_button", text="+", desc=f"Add one {ITEMS[i][0]}", action="inc", params={"item": i})])
                 for i, q in state.cart.items()]
        return N("screen", id="cart_screen", children=[
            N("header", id="title", text="Your cart"), *flash, N("list", id="cart_list", children=lines),
            N("text", id="subtotal_text", text=f"Subtotal {money(sub)}"), N("text", id="fee_text", text=f"Delivery {money(FEE)}"),
            N("text", id="total_text", text=f"Total {money(total)}"),
            N("button", id="checkout_button", text="Go to checkout", href="/go/checkout")]), "Cart"

    if name == "checkout":
        sub, total = cart_totals(state)
        address = state.draft["address"] or ("Current location" if state.perms.get("location") == "granted" else "")
        landscape = state.orientation == "landscape"
        if landscape:
            ws.trip(APP, "landscape_button_hidden")  # BUG: the screen doesn't scroll in landscape, so the button is cut off
        return N("screen", id="checkout_screen", children=[
            back_button("Cart"), N("header", id="title", text="Checkout"), *offline, *error,
            N("form", id="checkout_form", action="place_order", children=[
                N("input", id="address_input", name="address", text="Delivery address", value=address, desc="Delivery address"),
                N("input", id="phone_input", name="phone", text="Phone (10 digits)", value=state.draft["phone"], keyboard="tel", desc="Phone number"),
                N("text", id="payment_text", text="Payment: card ending 4242"),
                N("text", id="total_text", text=f"Total {money(total)}"),
                N("spacer"), N("spacer"),
                N("button", id="place_order_button", text="Place order", visible=not landscape),
            ])]), "Checkout"

    if name == "tracking":
        order = params.get("order")
        status = "Waiting for the restaurant…" if order is None else "Confirmed: the restaurant is preparing your food."
        return N("screen", id="tracking_screen", children=[
            N("header", id="title", text="Order placed!" if order is None else f"Order #{order}"),
            N("text", id="order_status", text=status), N("image", id="map_image", text="Live map", desc="Courier map"),
            N("button", id="done_button", text="Done", action="home")]), "Order tracking"

    if name == "settings":
        denied = state.perms.get("notifications") == "denied"
        if denied and state.notif_setting:
            ws.trip(APP, "notif_switch")  # BUG: shows On although the system permission is denied
        loc = {"granted": "Allowed", "denied": "Not allowed"}.get(state.perms.get("location", ""), "Not asked yet")
        return N("screen", id="settings_screen", children=[
            N("header", id="title", text="Settings"), *flash,
            N("switch", id="notifications_switch", text="Order notifications", checked=state.notif_setting, action="toggle_notifications",
              desc="Order notifications"),
            N("text", id="location_status", text=f"Location: {loc}"),
            N("text", id="account_text", text=f"Signed in as {ACCOUNT[0]}"),
            N("button", id="logout_button", text="Log out", action="logout", params={"style": "ghost"})]), "Settings"

    return N("screen", children=[N("header", text="Not found")]), "Not found"


def tabbar(state: State) -> N | None:
    if not state.logged_in or state.top[0] in ("login",):
        return None
    root = state.stack[0][0]
    count = sum(state.cart.values())
    return N("tabbar", id="bottom_navigation", children=[
        N("tab", id="tab_home", text="Home", desc="Home", href="/tab/home", checked=root == "home"),
        N("tab", id="tab_cart", text=f"Cart ({count})", desc="Cart", href="/tab/cart", checked=root == "cart"),
        N("tab", id="tab_settings", text="Settings", desc="Settings", href="/tab/settings", checked=root == "settings")])


def dialog(state: State) -> N | None:
    if not state.dialog:
        return None
    ios = state.platform == "ios"
    perm = state.dialog

    def btn(label, answer, android_id):
        return N("button", id=None if ios else android_id, text=label, action="permission", params={"perm": perm, "answer": answer}, system=True)

    if perm == "notifications":
        title = "“QuickBite” Would Like to Send You Notifications" if ios else "Allow QuickBite to send you notifications?"
        buttons = ([btn("Don’t Allow", "denied", ""), btn("Allow", "granted", "")] if ios else
                   [btn("Allow", "granted", "permission_allow_button"), btn("Don’t allow", "denied", "permission_deny_button")])
    else:
        title = "Allow “QuickBite” to use your location?" if ios else "Allow QuickBite to access this device’s location?"
        buttons = ([btn("Allow Once", "granted", ""), btn("Allow While Using App", "granted", ""), btn("Don’t Allow", "denied", "")] if ios else
                   [btn("While using the app", "granted", "permission_allow_foreground_only_button"),
                    btn("Only this time", "granted", "permission_allow_one_time_button"),
                    btn("Don’t allow", "denied", "permission_deny_button")])
    return N("dialog", id=None if ios else "grant_dialog", system=True, children=[
        N("header", id=None if ios else "permission_message", text=title, system=True), *buttons])


# ── app actions ──────────────────────────────────────────────────────────────

def act(ws, state: State, name: str, form: dict) -> None:
    state.flash = state.error = None
    if state.dialog and name != "permission":
        return  # a system dialog blocks the app until it's answered
    if name == "login":
        if (form.get("email", "").strip().lower(), form.get("password", "")) == ACCOUNT:
            state.logged_in, state.stack = True, [("home", {})]
            if "notifications" not in state.perms:
                state.dialog = "notifications"
            elif "location" not in state.perms:
                state.dialog = "location"
        else:
            state.error = "Email or password is incorrect."
    elif name == "permission":
        perm, answer = form.get("perm"), form.get("answer")
        if perm == state.dialog and answer in ("granted", "denied"):
            state.perms[perm] = answer
            state.dialog = "location" if perm == "notifications" and "location" not in state.perms else None
    elif name == "search":
        state.query = form.get("q", "").strip()[:60]
    elif name == "retry":
        pass
    elif name == "add":
        iid = int(form.get("item", 0) or 0)
        if iid in ITEMS:
            state.cart[iid] = min(10, state.cart.get(iid, 0) + 1)
            state.flash = f"Added {ITEMS[iid][0]} to your cart."
    elif name in ("inc", "dec"):
        iid = int(form.get("item", 0) or 0)
        if iid in state.cart:
            state.cart[iid] = min(10, state.cart[iid] + (1 if name == "inc" else -1))
            if state.cart[iid] <= 0:
                del state.cart[iid]
    elif name == "place_order":
        address, phone = form.get("address", "").strip(), form.get("phone", "").strip()
        state.draft = {"address": address, "phone": phone}
        compact = phone.replace(" ", "")
        if not state.cart:
            state.error = "Your cart is empty."
        elif not address:
            state.error = "Enter a delivery address."
        elif len(compact) != 10:  # BUG: only the length is checked, so letters get through
            state.error = "Enter a 10-digit phone number."
        else:
            if not compact.isdigit():
                ws.trip(APP, "phone_letters")
            if not state.online:  # BUG: offline orders "succeed" without being sent
                ws.trip(APP, "offline_order")
                state.stack.append(("tracking", {"order": None}))
                return
            state.orders.append({"id": state.next_order, "items": dict(state.cart)})
            state.stack.append(("tracking", {"order": state.next_order}))  # BUG (with back): checkout stays underneath
            state.next_order += 1
            state.cart, state.draft = {}, {"address": "", "phone": ""}
    elif name == "home":
        state.stack = [("home", {})]
    elif name == "back":
        back(ws, state)
    elif name == "toggle_notifications":
        state.notif_setting = not state.notif_setting
    elif name == "logout":
        state.logged_in, state.stack, state.cart = False, [("login", {})], {}


def go(state: State, screen_name: str, params: dict) -> None:
    if state.dialog or not state.logged_in:
        return
    if screen_name == "restaurant" and params.get("id", "").isdigit() and int(params["id"]) in RESTAURANTS:
        state.stack.append(("restaurant", {"id": params["id"]}))
    elif screen_name == "checkout" and state.cart:
        state.stack.append(("checkout", {}))
    state.flash = state.error = None


def tab(state: State, name: str) -> None:
    if state.logged_in and not state.dialog and name in ("home", "cart", "settings"):
        state.stack = [(name, {})]
        state.flash = state.error = None


# ── device actions ───────────────────────────────────────────────────────────

def back(ws, state: State) -> None:
    if state.dialog:
        return
    if state.top[0] == "tracking" and len(state.stack) > 1:
        ws.trip(APP, "back_to_checkout")  # BUG: back from tracking returns to the already-placed checkout
    if len(state.stack) > 1:
        state.stack.pop()
    else:
        state.backgrounded = True  # back on the root screen leaves the app
    state.flash = state.error = None


def device(ws, state: State, action: str) -> str | None:
    """Returns an error message, or None."""
    if action == "back":
        if state.platform != "android":
            return "iPhones have no Back button. Use the app's own navigation."
        back(ws, state)
    elif action == "rotate":
        state.orientation = "landscape" if state.orientation == "portrait" else "portrait"
        if state.top[0] == "cart" and state.cart:
            ws.trip(APP, "rotation_cart_lost")  # BUG: rotating recreates the screen and loses the cart
            state.cart = {}
    elif action == "network":
        state.online = not state.online
    elif action == "background":
        state.backgrounded = True
    elif action == "resume":
        state.backgrounded = False
        if state.logged_in:
            ws.trip(APP, "session_lost")  # BUG: returning to the app signs the user out
            state.logged_in, state.stack, state.dialog = False, [("login", {})], None
    elif action == "permissions":
        # like revoking them in system settings: the app asks again next time it needs them
        state.perms = {}
        if state.logged_in and not state.backgrounded:
            state.dialog = "notifications"
    elif action in ("android", "ios"):
        state.platform = action
    else:
        return "Unknown device action."
    return None
