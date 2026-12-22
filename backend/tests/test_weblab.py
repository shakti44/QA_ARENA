"""Web Testing Lab: every planted bug can really be reproduced in its app, reports only count for bugs the learner
reproduced (right page and kind of problem), and test-design missions are scored against the requirement."""
import uuid

import pytest

from app.lab.web.missions import AGE_BVA, BANK_HUNT, BY_SLUG, PASSWORD_EP, SHOP_HUNT, SIGNUP_HUNT


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"web{uuid.uuid4().hex[:6]}@example.com")


async def base_for(client, headers):
    r = await client.post("/lab/web/session", headers=headers)
    assert r.status_code == 200
    return r.json()["base"]


class App:
    def __init__(self, client, base, app):
        self.client, self.root = client, f"{base}/{app}"

    async def get(self, path="/"):
        r = await self.client.get(self.root + path, follow_redirects=True)
        assert r.status_code == 200, r.text[:300]
        return r.text

    async def post(self, path, **form):
        r = await self.client.post(self.root + path, data=form, follow_redirects=True)
        assert r.status_code == 200, r.text[:300]
        return r.text


GOOD = dict(name="Grace Hopper", username="grace_h", email="grace@example.com", age="30", country="Other",
            password="Cobol1959x", confirm="Cobol1959x", terms="yes")


async def trigger_signup(app):
    assert "Welcome, Hopper!" in await app.post("/", **GOOD)  # welcome_name (spec: Grace)
    assert "taken" not in await app.post("/", **{**GOOD, "username": "ADA_L"})  # username_case
    await app.post("/", **{**GOOD, "username": "u_tld", "email": "grace@example"})  # email_tld
    await app.post("/", **{**GOOD, "username": "u_age", "age": "17"})  # age_lower
    page = await app.post("/", **{**GOOD, "username": "u_pw", "password": "abcdef12", "confirm": "abcdef12"})
    assert "Password must be" in page  # password_min: 8 chars refused
    await app.post("/", **{k: v for k, v in {**GOOD, "username": "u_terms"}.items() if k != "terms"})  # terms


async def trigger_shop(app):
    assert "Out of stock" in await app.get("/")
    await app.post("/cart/add", id="3")  # out_of_stock
    assert "No products found" in await app.get("/search?q=travel")  # search_case
    await app.post("/cart/remove", id="3")
    await app.post("/cart/add", id="1")
    page = await app.post("/cart/update", id="1", qty="4")  # 4 × 12.50 = 50.00
    assert "4.99" in page  # free_shipping_boundary
    await app.post("/cart/update", id="1", qty="0")  # qty_below_one
    await app.post("/cart/update", id="1", qty="4")
    await app.post("/cart/coupon", code="SAVE10")
    await app.post("/cart/coupon", code="SAVE10")  # coupon_stacks
    page = await app.post("/checkout", name="Ada", address="1 Main St", postcode="")  # postcode_optional + confirmation_total
    assert "Total paid" in page


async def trigger_bank(app):
    assert "Incorrect password for sam" in await app.post("/login", username="sam", password="nope")  # user_enum
    await app.post("/login", username="sam", password="Pass-1234")
    assert "Insufficient funds" in await app.post("/transfer", **{"from": "checking", "to": "savings", "amount": "1200.00"})  # full_balance
    await app.post("/transfer", **{"from": "checking", "to": "checking", "amount": "10.005"})  # same_account + three_decimals
    await app.post("/transfer", **{"from": "savings", "to": "landlord", "amount": "600"})
    await app.post("/transfer", **{"from": "savings", "to": "landlord", "amount": "600"})  # daily_limit
    await app.get("/history")  # history_order
    await app.post("/logout")
    assert "Your accounts" in await app.get("/accounts")  # logout_session


def perfect_reports(hunt):
    return [{"title": f"Bug: {b.title}", "area": b.areas[0], "category": b.categories[0], "steps": "1. Open the page\n2. Do the thing",
             "expected": "It follows the requirement", "actual": "It does something else", "severity": b.severity, "priority": "P2"}
            for b in hunt.bugs]


@pytest.mark.parametrize("hunt, trigger", [(SIGNUP_HUNT, trigger_signup), (SHOP_HUNT, trigger_shop), (BANK_HUNT, trigger_bank)],
                         ids=["signup", "shop", "bank"])
async def test_every_planted_bug_can_be_reproduced_and_reported(client, learner, hunt, trigger):
    app = App(client, await base_for(client, learner), hunt.app)
    await trigger(app)
    r = await client.post(f"/lab/web/missions/{hunt.slug}/submit", headers=learner, json={"reports": perfect_reports(hunt)})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["found"] == len(hunt.bugs) and body["score"] == 100, [x for x in body["reports"] if not x["matched"]]
    assert body["xp_awarded"] == hunt.xp


async def test_reports_need_a_reproduced_bug(client, learner):
    await base_for(client, learner)  # a fresh session: nothing reproduced
    r = (await client.post(f"/lab/web/missions/{SIGNUP_HUNT.slug}/submit", headers=learner,
                           json={"reports": perfect_reports(SIGNUP_HUNT)})).json()
    assert r["found"] == 0 and r["score"] == 0 and "reproduced" in r["reports"][0]["notes"][0]


async def test_wrong_page_or_category_and_noise_are_penalised(client, learner):
    app = App(client, await base_for(client, learner), "signup")
    await trigger_signup(app)
    good = perfect_reports(SIGNUP_HUNT)
    wrong = [{**good[0], "area": "Welcome page"}, {**good[0], "category": "Security"}, {**good[0], "category": "Calculation"},
             {**good[0], "category": "Content", "area": "Registration form"}]
    r = (await client.post(f"/lab/web/missions/{SIGNUP_HUNT.slug}/submit", headers=learner, json={"reports": good[:2] + wrong})).json()
    assert r["found"] == 2 and r["false_reports"] == 4 and r["penalty"] == 10
    assert r["score"] == round(70 * 2 / 6 + 30) - 10


async def test_report_quality_rubric(client, learner):
    app = App(client, await base_for(client, learner), "signup")
    await trigger_signup(app)
    sloppy = {**perfect_reports(SIGNUP_HUNT)[0], "title": "bug", "steps": "try it", "expected": "ok", "actual": "ok", "severity": "Low"}
    r = (await client.post(f"/lab/web/missions/{SIGNUP_HUNT.slug}/submit", headers=learner, json={"reports": [sloppy]})).json()
    rep = r["reports"][0]
    assert rep["matched"] and rep["quality"] == 10 and len(rep["notes"]) == 4  # High bug reported as Low: 2 levels off


async def test_apps_follow_the_spec_where_there_is_no_bug(client, learner):
    app = App(client, await base_for(client, learner), "signup")
    page = await app.post("/", **{**GOOD, "age": "66", "password": "short1", "confirm": "nope", "name": "<script>x</script>"})
    assert "between 18 and 65" in page and "match" in page and "<script>x</script>" not in page and "&lt;script&gt;" in page
    bank = App(client, await base_for(client, learner), "bank")
    assert "Sign in to online banking" in await bank.get("/transfer")  # not signed in: redirected


async def test_app_pages_can_only_be_framed_by_qa_arena(client, learner):
    base = await base_for(client, learner)
    r = await client.get(f"{base}/shop/")
    assert "frame-ancestors" in r.headers["content-security-policy"] and "connect-src" not in r.headers["content-security-policy"]
    gone = await client.get("/lab/web/apps/not-a-token/shop/")
    assert gone.status_code == 404 and "expired" in gone.text


async def test_reset_clears_reproduced_bugs(client, learner):
    base = await base_for(client, learner)
    app = App(client, base, "signup")
    await trigger_signup(app)
    token = base.rsplit("/", 1)[1]
    assert (await client.post(f"/lab/web/apps/{token}/signup/reset")).status_code == 204
    r = (await client.post(f"/lab/web/missions/{SIGNUP_HUNT.slug}/submit", headers=learner, json={"reports": perfect_reports(SIGNUP_HUNT)})).json()
    assert r["found"] == 0


async def test_test_design_scoring(client, learner):
    best = [{"value": v, "expected": e} for v, e in [("17", "reject"), ("18", "accept"), ("65", "accept"), ("66", "reject"), ("", "reject"), ("18.5", "reject")]]
    r = (await client.post(f"/lab/web/missions/{AGE_BVA.slug}/submit", headers=learner, json={"rows": best})).json()
    assert r["score"] == 100 and not r["missed"]
    weak = [{"value": "30", "expected": "accept"}, {"value": "17", "expected": "accept"}]  # one wrong expectation
    r = (await client.post(f"/lab/web/missions/{AGE_BVA.slug}/submit", headers=learner, json={"rows": weak})).json()
    assert r["score"] == 10 and r["rows"][1] == {"index": 1, "correct": False, "should": "reject"} and "Just below the minimum" in r["missed"]
    pw = [{"value": v, "expected": e} for v, e in [("abc1234", "reject"), ("abcdefg1", "accept"), ("a" * 19 + "1", "accept"),
                                                    ("a" * 20 + "1", "reject"), ("abcdefgh", "reject"), ("hello12345", "accept"), ("", "reject")]]
    r = (await client.post(f"/lab/web/missions/{PASSWORD_EP.slug}/submit", headers=learner, json={"rows": pw})).json()
    assert r["score"] == 100, r


async def test_catalogue_hides_the_answers(client):
    listing = (await client.get("/lab/web/missions")).json()
    assert {m["slug"] for m in listing} == set(BY_SLUG)
    detail = (await client.get(f"/lab/web/missions/{BANK_HUNT.slug}")).json()
    text = str(detail)
    assert detail["bug_count"] == 7 and "logout_session" not in text and "Incorrect password" not in text
    assert "bugs" not in detail and "coverage" not in str((await client.get(f"/lab/web/missions/{AGE_BVA.slug}")).json())


async def test_submitting_needs_sign_in(client):
    r = await client.post(f"/lab/web/missions/{AGE_BVA.slug}/submit", json={"rows": [{"value": "1", "expected": "reject"}]})
    assert r.status_code == 401
