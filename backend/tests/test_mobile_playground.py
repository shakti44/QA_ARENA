"""Every mobile element playground snippet runs in the real sandbox against the simulated phone and passes.
Also checks the phone frame and the device model handle each TouchKit gesture."""
import pytest

from app.lab.mobile.appium_run import run_tests
from app.lab.mobile.device import Device
from app.lab.mobile.playground import ELEMENTS
from app.lab.mobile.touchkit import SCREENS

CASES = [pytest.param(e, platform, id=f"{e.slug}-{platform}") for e in ELEMENTS for platform in ("android", "ios")]


def test_every_touchkit_screen_has_a_playground_page():
    assert sorted(e.screen for e in ELEMENTS) == sorted(k for k, _, _ in SCREENS)


@pytest.mark.parametrize("element,platform", CASES)
async def test_snippet_passes_in_the_sandbox(execution_service, element, platform):
    res = await run_tests(getattr(element, platform))
    assert res["status"] == "passed", res["output"]
    assert res["failed"] == 0 and res["passed"] >= 1
    assert res["journal"]["drivers"][0]["app"] == "touchkit"


async def test_a_wrong_expectation_fails(execution_service):
    """The snippets assert real state: changing an expected value makes the test fail."""
    code = next(e for e in ELEMENTS if e.slug == "slider").android.replace("Volume: 80", "Volume: 70")
    res = await run_tests(code)
    assert res["status"] == "failed" and res["failed"] == 1


async def test_quickbite_is_still_the_default_app(execution_service):
    code = '''
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy

def test_default_app():
    driver = webdriver.Remote("http://127.0.0.1:4723", options=UiAutomator2Options())
    assert driver.find_element(AppiumBy.ID, "sign_in_button").text == "Sign in"
'''
    res = await run_tests(code)
    assert res["status"] == "passed", res["output"]


def test_frame_gestures_reach_the_app():
    """The phone frame posts gestures to /act/gesture with the element's gid: same effect as Appium."""
    d = Device(platform="android", app="touchkit")
    d.open("/go/refresh")
    d.act("gesture", {"kind": "swipe", "target": "feed_list", "dir": "down"})
    assert d.state.refreshes == 1
    d.act("back", {})
    d.open("/go/long_press")
    d.act("gesture", {"kind": "longpress", "target": "m2"})
    assert d.state.menu_for == "m2"
    d.act("back", {})
    d.open("/go/drag")
    d.act("gesture", {"kind": "drag", "target": "Review bug reports", "to": "done"})
    assert d.state.columns["done"] == ["Review bug reports"]
    d.act("gesture", {"kind": "drag", "target": "Review bug reports", "to": "nowhere"})
    assert d.state.columns["done"] == ["Review bug reports"]


def test_an_open_alert_blocks_the_app():
    d = Device(platform="ios", app="touchkit")
    d.open("/go/alerts")
    (_, ask), = d.locate("id", "delete_account_button")[0]
    d.tap(ask, {})
    found, parents = d.locate("id", "camera_button")
    d.tap(found[0][1], parents)
    assert d.state.dialog == "delete_account"
    assert d.answer_alert(False) and d.state.account == "Account kept"
