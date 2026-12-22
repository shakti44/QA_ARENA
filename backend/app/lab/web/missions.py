"""Web Testing Lab missions: bug hunts on the sample apps, and test-design exercises.

Planted-bug lists and coverage rules are server-only. Bug reports are matched to bugs the learner actually
reproduced in their own workspace (see core.WebWorkspace.trip), on the page and kind of problem they name.
"""
import re
from dataclasses import dataclass
from typing import Callable

from . import bank, shop, signup

APPS = {signup.APP: signup, shop.APP: shop, bank.APP: bank}
CATEGORIES = ["Functional", "Validation", "Calculation", "Content", "Security"]
SEVERITIES = ["Low", "Medium", "High", "Critical"]
PRIORITIES = ["P1", "P2", "P3", "P4"]


@dataclass
class Bug:
    key: str
    title: str
    areas: list[str]
    categories: list[str]
    severity: str


@dataclass
class BugHunt:
    slug: str
    title: str
    app: str
    difficulty: str
    summary: str
    brief: str
    requirements: list[str]
    bugs: list[Bug]
    xp: int
    kind: str = "bug_hunt"
    technique: str = "Exploratory testing"


@dataclass
class Coverage:
    key: str
    label: str  # shown after submitting when missed, as a hint
    points: int
    test: Callable[[str], bool]  # does this value cover it? (the row's expectation must also be right)


@dataclass
class TestDesign:
    slug: str
    title: str
    app: str
    difficulty: str
    summary: str
    brief: str
    requirements: list[str]
    field_label: str
    oracle: Callable[[str], bool]  # True = the system should accept this value
    coverage: list[Coverage]
    correctness_points: int
    xp: int
    kind: str = "test_design"
    technique: str = "Boundary value analysis"
    strip: bool = True  # compare values after trimming spaces


SIGNUP_HUNT = BugHunt(
    slug="hunt-signup-form", title="Break the sign-up form", app=signup.APP, difficulty="Beginner", xp=60,
    summary="A registration form with validation rules. Find where it doesn't follow its own requirements.",
    brief="""CodeCamp's new registration form is ready for testing. Compare its behaviour with the requirements,
try boundaries and unusual input, and report every bug you can reproduce. The form already has two accounts:
**ada_l** and **tester1**.""",
    requirements=[
        "Full name is required, 2 to 50 characters.",
        "Username: 3 to 15 letters, numbers or underscores, and unique, ignoring letter case (Ada_L and ada_l are the same username).",
        "Email must be a valid address with a domain and extension, like name@example.com.",
        "Age must be a whole number from 18 to 65 inclusive.",
        "Password: 8 to 20 characters with at least one number. Confirm password must match.",
        "The terms of service must be accepted.",
        "The welcome page greets the person by their first name and shows their username.",
    ],
    bugs=[
        Bug("age_lower", "Age 17 is accepted (the minimum is 18)", ["Registration form"], ["Validation"], "High"),
        Bug("password_min", "An 8-character password is rejected", ["Registration form"], ["Validation"], "Medium"),
        Bug("email_tld", "An email without a domain extension is accepted", ["Registration form"], ["Validation"], "Medium"),
        Bug("username_case", "Usernames that differ only in letter case are treated as new", ["Registration form"], ["Functional", "Validation"], "High"),
        Bug("terms", "Registration works without accepting the terms", ["Registration form"], ["Functional", "Validation"], "High"),
        Bug("welcome_name", "The welcome message uses the last name", ["Welcome page"], ["Content"], "Low"),
    ],
)

SHOP_HUNT = BugHunt(
    slug="hunt-shop-checkout", title="Test the ShopLite checkout", app=shop.APP, difficulty="Intermediate", xp=90,
    summary="Search, cart, coupons, shipping and checkout: find the money and logic bugs before customers do.",
    brief="""ShopLite's web store is about to launch. Test the whole purchase journey against the requirements.
Pay attention to numbers: totals, discounts and the free-shipping threshold.""",
    requirements=[
        "Search matches product names ignoring letter case.",
        "Out-of-stock products can't be added to the cart.",
        "Each product's quantity in the cart must be 1 to 10.",
        "Coupon SAVE10 gives 10% off the subtotal, and can be used once per order.",
        "Shipping is 4.99, and free when the subtotal is 50.00 or more.",
        "Total = subtotal − discount + shipping.",
        "Checkout requires name, address and postcode.",
        "The confirmation page shows the amount actually charged.",
    ],
    bugs=[
        Bug("search_case", "Search is case-sensitive", ["Search"], ["Functional"], "Medium"),
        Bug("out_of_stock", "Out-of-stock products can be added to the cart", ["Product list"], ["Functional", "Validation"], "High"),
        Bug("qty_below_one", "Cart accepts a quantity of 0 or less", ["Cart"], ["Validation", "Calculation"], "High"),
        Bug("coupon_stacks", "The coupon can be applied more than once", ["Cart"], ["Calculation", "Functional"], "High"),
        Bug("free_shipping_boundary", "Shipping is charged on exactly 50.00", ["Cart", "Checkout"], ["Calculation"], "Medium"),
        Bug("postcode_optional", "Checkout accepts an empty postcode", ["Checkout"], ["Validation"], "Medium"),
        Bug("confirmation_total", "Confirmation shows a total without the discount", ["Order confirmation"], ["Calculation", "Content"], "High"),
    ],
)

BANK_HUNT = BugHunt(
    slug="hunt-bank-transfers", title="Audit PayEasy online banking", app=bank.APP, difficulty="Advanced", xp=120,
    summary="Transfers, limits, history and sessions. Some bugs here lose money, others leak information.",
    brief="""PayEasy wants a release sign-off for online banking. Sign in as **sam** / **Pass-1234** and test
transfers, limits, history and the session, including what happens after logging out. Think like an attacker as well as a customer.""",
    requirements=[
        "Login errors must not reveal whether a username exists.",
        "After logging out, account pages must not be reachable without signing in again.",
        "Transfer amounts must be greater than 0 with at most 2 decimal places.",
        "Customers can transfer up to their full balance.",
        "The total of all transfers in a day can't exceed 1,000.00.",
        "The source and destination accounts must be different.",
        "Transfer history lists the newest transfer first.",
    ],
    bugs=[
        Bug("user_enum", "Login error reveals which usernames exist", ["Login"], ["Security"], "Medium"),
        Bug("logout_session", "Accounts page is still visible after logging out", ["Accounts"], ["Security"], "Critical"),
        Bug("three_decimals", "Amounts with 3 decimal places are accepted", ["Transfer"], ["Validation", "Calculation"], "Low"),
        Bug("full_balance", "Transferring the full balance is refused", ["Transfer"], ["Validation", "Calculation", "Functional"], "Medium"),
        Bug("daily_limit", "The daily limit is checked per transfer, not per day", ["Transfer"], ["Calculation", "Validation", "Functional"], "High"),
        Bug("same_account", "Money can be sent from an account to itself", ["Transfer"], ["Validation", "Functional"], "Medium"),
        Bug("history_order", "History shows the oldest transfer first", ["History"], ["Content", "Functional"], "Low"),
    ],
)


def _int(v: str) -> int | None:
    return int(v) if re.fullmatch(r"[+-]?\d+", v.strip()) else None


AGE_BVA = TestDesign(
    slug="design-age-boundaries", title="Boundary values for an age field", app=signup.APP, difficulty="Beginner", xp=40,
    technique="Boundary value analysis",
    summary="Choose the test values that prove an 18-to-65 age rule works, and say what should happen for each.",
    brief="""The CodeCamp sign-up form has an **Age** field. List the values you would test and whether the form should
**accept** or **reject** each one. Aim for the fewest values that still catch the classic mistakes. You can try your
values in the app on the left; the score compares your expectations with the **requirement**, not with what the app does.""",
    requirements=["Age must be a whole number from 18 to 65 inclusive."],
    field_label="Age value",
    oracle=lambda v: (n := _int(v)) is not None and 18 <= n <= 65,
    coverage=[
        Coverage("below_min", "Just below the minimum", 15, lambda v: _int(v) == 17),
        Coverage("min", "The minimum itself", 15, lambda v: _int(v) == 18),
        Coverage("max", "The maximum itself", 15, lambda v: _int(v) == 65),
        Coverage("above_max", "Just above the maximum", 15, lambda v: _int(v) == 66),
        Coverage("empty", "An empty value", 10, lambda v: v.strip() == ""),
        Coverage("not_whole", "Something that isn't a whole number (text or a decimal)", 10, lambda v: v.strip() != "" and _int(v) is None),
    ],
    correctness_points=20,
)

PASSWORD_EP = TestDesign(
    slug="design-password-partitions", title="Partitions and boundaries for a password rule", app=signup.APP,
    difficulty="Intermediate", xp=60, technique="Equivalence partitioning + BVA", strip=False,
    summary="Split a password rule into valid and invalid classes, then add its boundaries.",
    brief="""Design test data for the **Password** field. For each value, say whether the system should **accept** or
**reject** it. Cover each equivalence class once and the length boundaries on both sides. Values are used exactly as
typed, so spaces count as characters.""",
    requirements=["Password must be 8 to 20 characters long and contain at least one number (0-9)."],
    field_label="Password value",
    oracle=lambda v: 8 <= len(v) <= 20 and any(c.isdigit() for c in v),
    coverage=[
        Coverage("len7", "7 characters with a number (just too short)", 12, lambda v: len(v) == 7 and any(c.isdigit() for c in v)),
        Coverage("len8", "Exactly 8 characters with a number", 12, lambda v: len(v) == 8 and any(c.isdigit() for c in v)),
        Coverage("len20", "Exactly 20 characters with a number", 12, lambda v: len(v) == 20 and any(c.isdigit() for c in v)),
        Coverage("len21", "21 characters with a number (just too long)", 12, lambda v: len(v) == 21 and any(c.isdigit() for c in v)),
        Coverage("no_digit", "A valid length but no number", 12, lambda v: 8 <= len(v) <= 20 and not any(c.isdigit() for c in v)),
        Coverage("typical", "A typical valid password in the middle of the range", 10, lambda v: 9 <= len(v) <= 19 and any(c.isdigit() for c in v)),
        Coverage("empty", "An empty password", 10, lambda v: v == ""),
    ],
    correctness_points=20,
)

ALL: list[BugHunt | TestDesign] = [SIGNUP_HUNT, AGE_BVA, SHOP_HUNT, PASSWORD_EP, BANK_HUNT]
BY_SLUG = {m.slug: m for m in ALL}
MAX_REPORTS = 30
MAX_ROWS = 30


# ── scoring ──────────────────────────────────────────────────────────────────

def report_quality(r: dict, bug: Bug) -> tuple[int, list[str]]:
    """0-100 for how well a matched report is written, with notes on what to improve."""
    notes, score = [], 0
    title = r["title"].strip()
    if 10 <= len(title) <= 140:
        score += 20
    else:
        notes.append("Give it a specific title of 10 to 140 characters.")
    steps = [s for s in r["steps"].splitlines() if s.strip()]
    if len(steps) >= 2:
        score += 30
    elif steps:
        score += 10
        notes.append("Write the steps to reproduce as separate numbered lines.")
    else:
        notes.append("Add steps to reproduce.")
    exp, act = r["expected"].strip(), r["actual"].strip()
    if len(exp) >= 5 and len(act) >= 5 and exp.lower() != act.lower():
        score += 30
    else:
        notes.append("State the expected and the actual result separately.")
    gap = abs(SEVERITIES.index(r["severity"]) - SEVERITIES.index(bug.severity))
    if gap <= 1:
        score += 20
    else:
        notes.append(f"Severity looks off: think about the impact on users (we'd rate it {bug.severity}).")
    return score, notes


def score_hunt(m: BugHunt, reports: list[dict], triggered: set[str]) -> dict:
    """Matches each report to at most one reproduced bug; each bug counts once."""
    found: dict[str, int] = {}
    results = []
    for i, r in enumerate(reports):
        match = None
        for bug in m.bugs:
            if bug.key in found or f"{m.app}:{bug.key}" not in triggered:
                continue
            if r["area"] in bug.areas and r["category"] in bug.categories:
                match = bug
                break
        if match is None:
            dup = any(r["area"] in b.areas and r["category"] in b.categories and b.key in found for b in m.bugs)
            results.append({"index": i, "matched": False, "bug": None, "quality": None, "notes": [
                "This looks like a bug you've already reported." if dup else
                "No planted bug you've reproduced in this session matches this page and kind of problem. Check the page and category, "
                "and make sure you reproduced it in the app before submitting."]})
            continue
        q, notes = report_quality(r, match)
        found[match.key] = q
        results.append({"index": i, "matched": True, "bug": match.title, "quality": q, "notes": notes})
    false_reports = sum(1 for r in results if not r["matched"])
    detection = 70 * len(found) / len(m.bugs)
    quality = 30 * (sum(found.values()) / len(found) / 100) if found else 0
    penalty = 5 * max(0, false_reports - 2)
    score = max(0, min(100, round(detection + quality - penalty)))
    return {"score": score, "found": len(found), "total": len(m.bugs), "false_reports": false_reports, "penalty": penalty,
            "reports": results}


def score_design(m: TestDesign, rows: list[dict]) -> dict:
    results, correct = [], 0
    for i, row in enumerate(rows):
        value = row["value"].strip() if m.strip else row["value"]
        should = "accept" if m.oracle(value) else "reject"
        ok = row["expected"] == should
        correct += ok
        results.append({"index": i, "correct": ok, "should": should})
    covered, missed, points = [], [], 0
    for c in m.coverage:
        hit = any(results[i]["correct"] and c.test(rows[i]["value"].strip() if m.strip else rows[i]["value"]) for i in range(len(rows)))
        if hit:
            covered.append(c.label)
            points += c.points
        else:
            missed.append(c.label)
    accuracy = correct / len(rows) if rows else 0
    points += round(m.correctness_points * accuracy)
    return {"score": min(100, points), "rows": results, "covered": covered, "missed": missed, "correct": correct, "total_rows": len(rows)}


def public(m: BugHunt | TestDesign, areas: list[str] | None = None) -> dict:
    base = {"slug": m.slug, "title": m.title, "kind": m.kind, "app": m.app, "difficulty": m.difficulty, "summary": m.summary,
            "brief": m.brief, "requirements": m.requirements, "technique": m.technique, "xp": m.xp}
    if isinstance(m, BugHunt):
        base |= {"areas": areas or APPS[m.app].AREAS, "categories": CATEGORIES, "severities": SEVERITIES, "priorities": PRIORITIES,
                 "bug_count": len(m.bugs), "max_reports": MAX_REPORTS}
    else:
        base |= {"field_label": m.field_label, "max_rows": MAX_ROWS, "exact_values": not m.strip}
    return base


def rubric(m: BugHunt | TestDesign) -> dict:
    """What the missions table stores for admins (callables can't be stored)."""
    if isinstance(m, BugHunt):
        return {"bugs": [b.__dict__ for b in m.bugs]}
    return {"coverage": [{"key": c.key, "label": c.label, "points": c.points} for c in m.coverage], "correctness_points": m.correctness_points}
