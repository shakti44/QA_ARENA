"""Mobile Testing Lab missions: a QuickBite bug hunt, locator missions and Appium tasks."""
import re
from dataclasses import dataclass, field

from ..web.missions import Bug, BugHunt
from . import quickbite as app
from .device import Device
from .locators import LocatorError, find

# ── bug hunt ─────────────────────────────────────────────────────────────────

QUICKBITE_HUNT = BugHunt(
    slug="hunt-quickbite-mobile", title="Test QuickBite on a phone", app=app.APP, difficulty="Intermediate", xp=100,
    technique="Mobile exploratory testing",
    summary="A food-delivery app with 8 planted bugs that only show up when you use it like a phone: rotate it, go offline, "
            "deny permissions, leave and come back.",
    brief="QuickBite is going into beta. Test it on the simulated phone: use the app, and use the device controls under the "
          "screen (Back, rotate, network, send the app to the background and resume it, switch between Android and iOS). "
          f"Sign in with {app.ACCOUNT[0]} / {app.ACCOUNT[1]}. Report every bug you can reproduce.",
    requirements=[
        "After signing in, the app asks for notification and location permission. Both can be allowed or denied.",
        "If location is denied, the app still works and asks the customer to choose a delivery address.",
        "The cart keeps its contents when the phone is rotated.",
        "Checkout works in portrait and landscape: every field and button can be reached.",
        "The phone number must be exactly 10 digits.",
        "Orders can't be placed while offline: the app explains that the phone needs a connection.",
        "After an order is placed, going back must not return to the completed checkout.",
        "Leaving the app and coming back keeps the customer signed in.",
        "The Order notifications switch reflects whether notifications are allowed by the system.",
    ],
    bugs=[
        Bug("location_denied", "Denying location breaks the home screen", ["Home"], ["Functional"], "High"),
        Bug("rotation_cart_lost", "Rotating the phone on the cart empties it", ["Cart"], ["Functional"], "High"),
        Bug("landscape_button_hidden", "Place order can't be reached in landscape", ["Checkout"], ["Functional", "Content"], "High"),
        Bug("phone_letters", "Phone number accepts letters", ["Checkout"], ["Validation"], "Medium"),
        Bug("offline_order", "Placing an order offline appears to succeed", ["Checkout", "Order tracking"], ["Functional"], "Critical"),
        Bug("back_to_checkout", "Back from order tracking returns to the finished checkout", ["Order tracking", "Checkout"], ["Functional"], "Medium"),
        Bug("session_lost", "Coming back to the app signs the customer out", ["Login", "Home"], ["Functional", "Security"], "High"),
        Bug("notif_switch", "Notifications switch shows On after permission was denied", ["Settings"], ["Content", "Functional"], "Low"),
    ],
)

# ── locator missions ─────────────────────────────────────────────────────────


def scene(name: str, platform: str) -> Device:
    """A device already showing a given screen, for locator practice."""
    d = Device(platform=platform)
    s = d.state
    if name == "login":
        return d
    s.logged_in = True
    if name == "notifications_dialog":
        s.stack, s.dialog = [("home", {})], "notifications"
        return d
    s.perms = {"notifications": "granted", "location": "granted"}
    s.stack = {"home": [("home", {})], "restaurant": [("home", {}), ("restaurant", {"id": "2"})],
               "cart": [("cart", {})], "checkout": [("cart", {}), ("checkout", {})], "settings": [("settings", {})]}[name]
    if name in ("cart", "checkout"):
        s.cart = {11: 1, 22: 2}
    return d


SCENES = {"login": "Sign in", "notifications_dialog": "Notification permission dialog", "home": "Home", "restaurant": "Green Bowl menu",
          "cart": "Cart", "checkout": "Checkout", "settings": "Settings"}


@dataclass
class Target:
    key: str
    scene: str
    label: str  # what to locate, in words
    node_id: str  # the element's id in the UI tree
    nth: int = 0  # which element with that id (for repeated rows)
    points: int = 0


@dataclass
class LocatorMission:
    slug: str
    title: str
    platform: str
    difficulty: str
    summary: str
    brief: str
    targets: list[Target]
    xp: int
    kind: str = "locators"
    technique: str = "Appium locators"
    app: str = app.APP
    requirements: list[str] = field(default_factory=list)


ANDROID_LOCATORS = LocatorMission(
    slug="locators-android", title="Find elements on Android", platform="android", difficulty="Beginner", xp=50,
    summary="Write Appium locators for 6 elements of QuickBite on Android, checked against the real page source.",
    brief="For each element, choose a strategy and write a locator. A locator scores when it matches exactly that one "
          "element. Stable locators (resource-id, accessibility id, or an XPath on those attributes) score full marks; "
          "locators that depend on position or layout score less, because they break when the screen changes.",
    targets=[
        Target("email", "login", "The email field", "email_input", points=15),
        Target("sign_in", "login", "The Sign in button", "sign_in_button", points=15),
        Target("allow", "notifications_dialog", "The Allow button on the notification permission dialog (it belongs to Android, not QuickBite)",
               "permission_allow_button", points=20),
        Target("second_restaurant", "home", "The Green Bowl restaurant card", "restaurant_card", nth=1, points=20),
        Target("add_smoothie", "restaurant", "The Add button for the Mango smoothie", "add_to_cart_button", nth=1, points=15),
        Target("total", "cart", "The cart total", "total_text", points=15),
    ],
)

IOS_LOCATORS = LocatorMission(
    slug="locators-ios", title="Find elements on iOS", platform="ios", difficulty="Intermediate", xp=70,
    summary="The same app on iOS: XCUITest element types, accessibility identifiers and predicate strings.",
    brief="iOS page source looks different: elements are XCUIElementType… with name, label and value. Write a locator "
          "for each element. Predicate strings (-ios predicate string) are the fast, stable choice on iOS; long XPaths "
          "are slow there and score less.",
    targets=[
        Target("password", "login", "The password field (a secure text field)", "password_input", points=15),
        Target("dont_allow", "notifications_dialog", "The Don’t Allow button on the system notification alert", "", points=20),
        Target("search", "home", "The search field", "search_input", points=15),
        Target("settings_tab", "home", "The Settings tab in the tab bar", "tab_settings", points=15),
        Target("notif_switch", "settings", "The Order notifications switch", "notifications_switch", points=15),
        Target("place_order", "checkout", "The Place order button", "place_order_button", points=20),
    ],
)

LOCATOR_MISSIONS = {m.slug: m for m in (ANDROID_LOCATORS, IOS_LOCATORS)}


def _target_element(tree, nodes, t: Target):
    if t.node_id:
        found = [el for el, n in nodes.items() if n.id == t.node_id]
    else:  # iOS system alert buttons have no identifier: find by label
        found = [el for el, n in nodes.items() if n.kind == "button" and n.system and (n.text or "").startswith("Don")]
    order = {el: i for i, el in enumerate(tree.iter())}
    found.sort(key=lambda el: order[el])
    return found[t.nth]


STABLE_ATTRS = ("resource-id", "content-desc", "name", "label", "text")


def stability(strategy: str, value: str) -> tuple[float, str | None]:
    """How robust a locator is: 1.0 full marks, lower for brittle ones, with a hint."""
    v = value.strip()
    if strategy in ("id", "accessibility id"):
        return 1.0, None
    if strategy == "-android uiautomator":
        if re.search(r"\.instance\(", v):
            return 0.7, "instance(n) depends on the order of elements; prefer a resourceId or description."
        return 1.0, None
    if strategy == "-ios predicate string":
        return 1.0, None
    if strategy == "class name":
        return 0.4, "A class name matches every element of that type; it only works while there's exactly one."
    if strategy == "xpath":
        if not v.startswith("//") or re.search(r"\[\d+\]", v):
            return 0.6, "Absolute paths and positions like [2] break when the layout changes; use attributes."
        if not any(f"@{a}" in v for a in STABLE_ATTRS):
            return 0.7, "This XPath doesn't use an identifying attribute such as @resource-id, @content-desc or @name."
        return 0.9, "XPath works, but id / accessibility id (or a predicate on iOS) is faster and clearer."
    return 0.0, None


def score_locators(m: LocatorMission, answers: dict[str, dict]) -> dict:
    total = sum(t.points for t in m.targets)
    got, rows = 0.0, []
    for t in m.targets:
        a = answers.get(t.key) or {}
        strategy, value = a.get("strategy", ""), a.get("value", "")
        d = scene(t.scene, m.platform)
        row = {"key": t.key, "label": t.label, "points": 0, "max": t.points, "matches": 0, "correct": False, "note": None}
        if not value.strip():
            row["note"] = "No locator given."
        else:
            _, tree, nodes = d.source()
            try:
                found = find(tree, m.platform, strategy, value)
            except LocatorError as e:
                row["note"] = str(e)
                found = None
            if found is not None:
                row["matches"] = len(found)
                want = _target_element(tree, nodes, t)
                if len(found) == 1 and found[0] is want:
                    factor, hint = stability(strategy, value)
                    row["correct"] = True
                    row["points"] = round(t.points * factor)
                    row["note"] = hint
                elif not found:
                    row["note"] = "Matches nothing on this screen."
                elif any(el is want for el in found):
                    row["note"] = f"Matches {len(found)} elements; it has to identify exactly one."
                else:
                    row["note"] = "Matches a different element."
        got += row["points"]
        rows.append(row)
    return {"score": round(100 * got / total), "rows": rows}


def locator_public(m: LocatorMission) -> dict:
    return {"slug": m.slug, "title": m.title, "kind": m.kind, "app": m.app, "difficulty": m.difficulty, "summary": m.summary,
            "brief": m.brief, "technique": m.technique, "xp": m.xp, "platform": m.platform, "requirements": m.requirements,
            "targets": [{"key": t.key, "scene": t.scene, "scene_title": SCENES[t.scene], "label": t.label, "points": t.points}
                        for t in m.targets]}


# ── Appium tasks ─────────────────────────────────────────────────────────────

ANDROID_FIXTURE = """import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app_package = "com.quickbite.app"
    d = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield d
    d.quit()

"""

IOS_FIXTURE = """import pytest
from appium import webdriver
from appium.options.ios import XCUITestOptions
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = XCUITestOptions()
    options.bundle_id = "com.quickbite.ios"
    d = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield d
    d.quit()

"""


@dataclass
class AppiumTask:
    slug: str
    title: str
    difficulty: str
    xp: int
    summary: str
    goal: str
    starter: str
    check: object  # (result, journal) -> str | None: None when done, else what's missing
    kind: str = "appium"


def _drivers(j):
    return (j or {}).get("drivers", [])


def _events(j, kind):
    return [e for e in (j or {}).get("events", []) if e and e[0] == kind]


def _passing(r):
    return None if r["status"] == "passed" and r["passed"] > 0 else "Your tests need to run and pass."


def _check_sign_in(r, j):
    return _passing(r) or (None if any(d["logged_in"] for d in _drivers(j)) else "No test signed in to QuickBite.")


def _check_permissions(r, j):
    if _passing(r):
        return _passing(r)
    ok = any(d["logged_in"] and d["dialog"] is None and len(d["perms"]) == 2 for d in _drivers(j))
    return None if ok else "Answer both permission dialogs (notifications and location) so the home screen is usable."


def _check_cart(r, j):
    if _passing(r):
        return _passing(r)
    if not any(d["cart"] > 0 for d in _drivers(j)):
        return "Add something to the cart."
    if not any(e[1] == "total_text" for e in _events(j, "text")):
        return "Read the cart total (total_text) and assert on it."
    return None


def _check_rotation(r, j):
    if not any(d["orientation"] == "landscape" and d["screen"] == "cart" for d in _drivers(j)):
        return "Rotate the phone to landscape while the cart is open."
    if r["failed"] < 1 or "AssertionError" not in r["output"]:
        return "Your test should fail with an assertion that shows the bug (the cart empties). It passed or failed for another reason."
    return None


def _check_ios_search(r, j):
    if _passing(r):
        return _passing(r)
    ios = [d for d in _drivers(j) if d["platform"] == "ios"]
    if not ios:
        return "Start an iOS session (XCUITestOptions)."
    if not any(e[1] == "-ios predicate string" for e in _events(j, "find")):
        return "Find at least one element with an -ios predicate string."
    if not any(d["query"] for d in ios):
        return "Search for a restaurant."
    return None


APPIUM_TASKS = [
    AppiumTask("appium-sign-in", "Sign in with Appium", "Beginner", 20,
               "Your first Appium test: find the fields, type, tap and check the result.",
               "Write a test that signs in to QuickBite (alex@quickbite.test / Bite-1234) and asserts that something on "
               "the next screen proves it worked.",
               ANDROID_FIXTURE + '''def test_sign_in(driver):
    driver.find_element(AppiumBy.ID, "email_input").send_keys("alex@quickbite.test")
    # type the password, tap Sign in, then assert
''', _check_sign_in),
    AppiumTask("appium-permissions", "Handle system permission dialogs", "Beginner", 25,
               "Permission dialogs belong to the operating system, not the app. Locate and answer them.",
               "After signing in, Android asks for notification and then location permission. Answer both and assert "
               "that the restaurant list is shown. Inspect the dialog first: its buttons come from com.android.permissioncontroller.",
               ANDROID_FIXTURE + '''def test_permissions(driver):
    ...
''', _check_permissions),
    AppiumTask("appium-cart-total", "Add to cart and verify the total", "Intermediate", 30,
               "A real end-to-end flow: navigate, add items and check a calculated value.",
               "Sign in, open a restaurant, add items and open the cart. Assert the total is right: the subtotal plus the "
               "£2.99 delivery fee.",
               ANDROID_FIXTURE + '''def test_cart_total(driver):
    ...
''', _check_cart),
    AppiumTask("appium-rotation-bug", "Catch the rotation bug", "Intermediate", 35,
               "Write a test that exposes a real bug: it should fail, for the right reason.",
               "Requirement: the cart keeps its contents when the phone is rotated. Write a test that adds an item, opens "
               "the cart, rotates to landscape (driver.orientation = \"LANDSCAPE\") and asserts the item is still there. "
               "QuickBite has this bug, so a good test fails with an assertion error.",
               ANDROID_FIXTURE + '''def test_cart_survives_rotation(driver):
    ...
''', _check_rotation),
    AppiumTask("appium-ios-search", "Search on iOS with predicates", "Advanced", 40,
               "Same app, different platform: XCUITest element types and -ios predicate string locators.",
               "Start an iOS session, sign in, answer the permission alerts, search for a restaurant and assert that only "
               "matching restaurants are listed. Use at least one -ios predicate string locator.",
               IOS_FIXTURE + '''def test_search(driver):
    ...
''', _check_ios_search),
]
APPIUM_BY_SLUG = {t.slug: t for t in APPIUM_TASKS}


def appium_public(t: AppiumTask) -> dict:
    return {"slug": t.slug, "title": t.title, "kind": t.kind, "difficulty": t.difficulty, "xp": t.xp, "summary": t.summary,
            "goal": t.goal, "starter": t.starter}
