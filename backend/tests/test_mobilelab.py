"""Mobile Testing Lab: every planted bug can be reproduced through the phone (HTTP) and its device controls,
locators are evaluated against the real page source, and Appium tests really run against the simulated phone."""
import uuid

import pytest

from app.lab.mobile.missions import ANDROID_LOCATORS, APPIUM_TASKS, IOS_LOCATORS, QUICKBITE_HUNT


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"mob{uuid.uuid4().hex[:6]}@example.com")


class Phone:
    def __init__(self, client, token):
        self.client, self.token = client, token
        self.root = f"/lab/mobile/device/{token}"

    async def screen(self):
        r = await self.client.get(self.root + "/screen")
        assert r.status_code == 200
        return r.text

    async def act(self, name, **form):
        r = await self.client.post(f"{self.root}/act/{name}", data=form, follow_redirects=True)
        assert r.status_code == 200, r.text[:200]
        return r.text

    async def open(self, href):
        r = await self.client.get(self.root + href, follow_redirects=True)
        assert r.status_code == 200
        return r.text

    async def control(self, action):
        r = await self.client.post(f"{self.root}/control/{action}")
        assert r.status_code == 200, r.text
        return r.json()

    async def login(self, notifications="granted", location="granted"):
        page = await self.act("login", email="alex@quickbite.test", password="Bite-1234")
        assert "Allow QuickBite to send you notifications?" in page
        await self.act("permission", perm="notifications", answer=notifications)
        return await self.act("permission", perm="location", answer=location)


async def phone_for(client, headers) -> Phone:
    r = await client.post("/lab/mobile/session", headers=headers)
    assert r.status_code == 200
    return Phone(client, r.json()["token"])


async def trigger_all(p: Phone):
    assert "Something went wrong" in await p.login(notifications="denied", location="denied")  # location_denied
    assert 'aria-pressed="true"' in await p.open("/tab/settings")  # notif_switch: On although denied
    await p.control("permissions")  # revoke them, as in system settings: the app asks again
    await p.act("permission", perm="notifications", answer="granted")
    await p.act("permission", perm="location", answer="granted")
    await p.open("/go/restaurant?id=1")
    await p.act("add", item="11")
    await p.open("/tab/cart")
    await p.control("rotate")  # rotation_cart_lost
    assert "Your cart is empty" in await p.screen()
    await p.control("rotate")
    await p.open("/tab/home")
    await p.open("/go/restaurant?id=1")
    await p.act("add", item="12")
    await p.open("/tab/cart")
    await p.open("/go/checkout")
    await p.control("rotate")  # landscape_button_hidden
    assert "Place order" not in await p.screen()
    await p.control("rotate")
    await p.control("network")
    assert "Order placed!" in await p.act("place_order", address="1 Test Street", phone="12345abcde")  # phone_letters + offline_order
    await p.control("network")
    await p.control("back")
    page = await p.act("place_order", address="1 Test Street", phone="0123456789")
    assert "Order #7001" in page
    await p.control("back")  # back_to_checkout
    assert "Checkout" in await p.screen()
    await p.control("background")
    st = await p.control("resume")  # session_lost
    assert st["screen"] == "login"


def perfect_reports():
    return [{"title": b.title, "area": b.areas[0], "category": b.categories[0], "severity": b.severity, "priority": "P2",
             "steps": "1. Sign in\n2. Do the thing\n3. Look at the screen", "expected": "What the requirement says",
             "actual": "What happened instead"} for b in QUICKBITE_HUNT.bugs]


async def test_every_bug_reproducible_and_perfect_reports_score_100(client, learner):
    p = await phone_for(client, learner)
    await trigger_all(p)
    r = await client.post(f"/lab/mobile/missions/{QUICKBITE_HUNT.slug}/submit", headers=learner, json={"reports": perfect_reports()})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["found"] == len(QUICKBITE_HUNT.bugs) and body["score"] == 100


async def test_reports_for_bugs_not_reproduced_do_not_count(client, learner):
    await phone_for(client, learner)
    r = await client.post(f"/lab/mobile/missions/{QUICKBITE_HUNT.slug}/submit", headers=learner, json={"reports": perfect_reports()})
    assert r.json()["found"] == 0


async def test_requirements_hold_where_there_is_no_bug(client, learner):
    p = await phone_for(client, learner)
    assert "Email or password is incorrect" in await p.act("login", email="alex@quickbite.test", password="wrong")
    page = await p.login()
    assert "Restaurants near you" in page and "Current location" in page
    await p.open("/go/restaurant?id=2")
    await p.act("add", item="21")
    await p.open("/tab/cart")
    await p.open("/go/checkout")
    assert "Enter a 10-digit phone number" in await p.act("place_order", address="1 Test Street", phone="12345")
    # iOS has no back button; the dialog blocks the app until answered
    r = await client.post(p.root + "/control/ios")
    assert r.json()["platform"] == "ios"
    assert (await client.post(p.root + "/control/back")).status_code == 422


async def test_page_source_and_locate(client, learner):
    p = await phone_for(client, learner)
    xml = (await client.get(p.root + "/source")).json()["xml"]
    assert 'resource-id="com.quickbite.app:id/email_input"' in xml and "<hierarchy" in xml
    r = (await client.post(p.root + "/locate", json={"strategy": "id", "value": "sign_in_button"})).json()
    assert r["count"] == 1 and r["matches"][0]["attrs"]["text"] == "Sign in"
    r = (await client.post(p.root + "/locate", json={"strategy": "xpath", "value": "//*["})).json()
    assert r["error"] and r["count"] == 0
    await client.post(p.root + "/control/ios")
    xml = (await client.get(p.root + "/source")).json()["xml"]
    assert "XCUIElementTypeSecureTextField" in xml and "<AppiumAUT>" in xml
    r = (await client.post(p.root + "/locate", json={"strategy": "-ios predicate string", "value": "label == 'Sign in'"})).json()
    assert r["count"] == 1


async def test_user_input_is_escaped(client, learner):
    p = await phone_for(client, learner)
    page = await p.act("login", email="<script>alert(1)</script>", password="x")
    assert "<script>alert(1)" not in page
    await p.login()
    page = await p.act("search", q="<img src=x onerror=alert(1)>")
    assert "<img src=x" not in page and "&lt;img" in page


async def test_frame_headers_and_expired_token(client):
    r = await client.get("/lab/mobile/device/not-a-token/screen")
    assert r.status_code == 404
    assert "frame-ancestors" in r.headers["content-security-policy"]


ANDROID_ANSWERS = {"email": ("id", "email_input"), "sign_in": ("id", "sign_in_button"),
                   "allow": ("id", "permission_allow_button"), "second_restaurant": ("accessibility id", "Restaurant: Green Bowl"),
                   "add_smoothie": ("accessibility id", "Add Mango smoothie"), "total": ("id", "total_text")}
IOS_ANSWERS = {"password": ("accessibility id", "password_input"), "dont_allow": ("-ios predicate string", "label BEGINSWITH 'Don'"),
               "search": ("accessibility id", "search_input"), "settings_tab": ("accessibility id", "tab_settings"),
               "notif_switch": ("accessibility id", "notifications_switch"), "place_order": ("-ios predicate string", "name == 'place_order_button'")}


@pytest.mark.parametrize("m,answers", [(ANDROID_LOCATORS, ANDROID_ANSWERS), (IOS_LOCATORS, IOS_ANSWERS)])
async def test_locator_missions_full_marks(client, learner, m, answers):
    assert set(answers) == {t.key for t in m.targets}
    body = {"answers": {k: {"strategy": s, "value": v} for k, (s, v) in answers.items()}}
    r = (await client.post(f"/lab/mobile/missions/{m.slug}/submit", headers=learner, json=body)).json()
    assert r["score"] == 100, r["rows"]
    assert r["xp_awarded"] == m.xp


async def test_locators_must_identify_exactly_the_target(client, learner):
    body = {"answers": {"email": {"strategy": "class name", "value": "android.widget.EditText"},
                        "sign_in": {"strategy": "id", "value": "email_input"},
                        "total": {"strategy": "xpath", "value": "//*[@resource-id='com.quickbite.app:id/total_text']"}}}
    r = (await client.post(f"/lab/mobile/missions/{ANDROID_LOCATORS.slug}/submit", headers=learner, json=body)).json()
    rows = {x["key"]: x for x in r["rows"]}
    assert rows["email"]["matches"] == 2 and not rows["email"]["correct"]
    assert rows["sign_in"]["note"] == "Matches a different element."
    assert rows["total"]["correct"] and 0 < rows["total"]["points"] < rows["total"]["max"]  # XPath works but scores less


async def test_catalogue_never_reveals_answers(client):
    for slug in (QUICKBITE_HUNT.slug, ANDROID_LOCATORS.slug):
        text = (await client.get(f"/lab/mobile/missions/{slug}")).text
        assert "rotation_cart_lost" not in text and "node_id" not in text and "total_text" not in text
    assert len((await client.get("/lab/mobile/missions")).json()) == 3 + len(APPIUM_TASKS)


SIGN_IN = '''import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


@pytest.fixture
def driver():
    d = webdriver.Remote("http://127.0.0.1:4723", options=UiAutomator2Options())
    yield d
    d.quit()


def test_sign_in(driver):
    driver.find_element(AppiumBy.ID, "email_input").send_keys("alex@quickbite.test")
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Password").send_keys("Bite-1234")
    driver.find_element(AppiumBy.ID, "sign_in_button").click()
    allow = WebDriverWait(driver, 5).until(EC.element_to_be_clickable((AppiumBy.ID, "permission_allow_button")))
    assert allow.text == "Allow"
'''

ROTATION = SIGN_IN.replace("    assert allow.text == \"Allow\"\n", '''    allow.click()
    driver.find_element(AppiumBy.XPATH, '//*[@text="While using the app"]').click()
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Restaurant: Pizza Planet").click()
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Add Margherita").click()
    driver.find_element(AppiumBy.ID, "tab_cart").click()
    driver.orientation = "LANDSCAPE"
    assert driver.find_elements(AppiumBy.ID, "cart_line"), "the cart emptied when the phone rotated"
''')


async def test_appium_task_runs_and_awards_xp_once(client, learner, execution_service):
    r = (await client.post("/lab/mobile/appium/run", headers=learner, json={"code": SIGN_IN, "task": "appium-sign-in"})).json()
    assert r["status"] == "passed" and r["passed"] == 1, r["output"]
    assert r["task"]["done"] and r["task"]["xp_awarded"] == 20
    r = (await client.post("/lab/mobile/appium/run", headers=learner, json={"code": SIGN_IN, "task": "appium-sign-in"})).json()
    assert r["task"]["xp_awarded"] == 0
    # signing in is not answering the permission dialogs
    r = (await client.post("/lab/mobile/appium/run", headers=learner, json={"code": SIGN_IN, "task": "appium-permissions"})).json()
    assert not r["task"]["done"] and "permission" in r["task"]["missing"]


async def test_appium_test_catches_the_rotation_bug(client, learner, execution_service):
    r = (await client.post("/lab/mobile/appium/run", headers=learner, json={"code": ROTATION, "task": "appium-rotation-bug"})).json()
    assert r["status"] == "failed" and "the cart emptied" in r["output"]
    assert r["task"]["done"], r["task"]


async def test_appium_imports_are_restricted(client, learner, execution_service):
    bad = SIGN_IN.replace("import pytest", "import pytest\nimport subprocess")
    r = (await client.post("/lab/mobile/appium/run", headers=learner, json={"code": bad})).json()
    assert r["status"] == "invalid" and "subprocess" in r["message"]
