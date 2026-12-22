"""Appium-style Python tests against the simulated phone, run in the sandbox.

The sandbox has no network and no emulator, so `CONFTEST` registers small `appium` and `selenium` modules that
implement the commonly used parts of the real client APIs (Remote, AppiumBy, options, WebDriverWait, expected
conditions, exceptions) on top of an in-process QuickBite `Device`. Learners write ordinary Appium Python; the
same code runs against a real Appium server later, through a different device provider (see providers.py).
"""
import json
import re
import secrets
from pathlib import Path

from ...execution import run_job

HERE = Path(__file__).parent
SOURCES = {"mobile_ui.py": "ui.py", "mobile_app.py": "quickbite.py", "mobile_locators.py": "locators.py", "mobile_device.py": "device.py"}
ALLOWED = ["appium", "selenium", "time", "re"]

CONFTEST = r'''import json
import sys
import types

import pytest

import mobile_app
import mobile_device
from mobile_locators import LocatorError

_JOURNAL = []
_DRIVERS = []


def _module(name, **attrs):
    m = sys.modules.get(name) or types.ModuleType(name)
    m.__dict__.update(attrs)
    sys.modules[name] = m
    if "." in name:
        parent, child = name.rsplit(".", 1)
        setattr(_module(parent), child, m)
    return m


class WebDriverException(Exception):
    def __init__(self, msg=None, *args):
        super().__init__(msg)
        self.msg = msg

    def __str__(self):
        return f"Message: {self.msg}"


class NoSuchElementException(WebDriverException): pass
class InvalidSelectorException(WebDriverException): pass
class StaleElementReferenceException(WebDriverException): pass
class ElementNotInteractableException(WebDriverException): pass
class TimeoutException(WebDriverException): pass
class InvalidArgumentException(WebDriverException): pass


class AppiumBy:
    ID = "id"
    XPATH = "xpath"
    CLASS_NAME = "class name"
    NAME = "name"
    ACCESSIBILITY_ID = "accessibility id"
    ANDROID_UIAUTOMATOR = "-android uiautomator"
    IOS_PREDICATE = "-ios predicate string"
    IOS_CLASS_CHAIN = "-ios class chain"


class By:
    ID = "id"
    XPATH = "xpath"
    CLASS_NAME = "class name"
    NAME = "name"


class AppiumOptions:
    _platform = None

    def __init__(self):
        object.__setattr__(self, "capabilities", {"platformName": self._platform} if self._platform else {})

    def set_capability(self, name, value):
        self.capabilities[name] = value
        return self

    def load_capabilities(self, caps):
        self.capabilities.update(caps)
        return self

    def __setattr__(self, name, value):
        camel = name.split("_")[0] + "".join(p.title() for p in name.split("_")[1:])
        self.capabilities[camel] = value

    def __getattr__(self, name):
        camel = name.split("_")[0] + "".join(p.title() for p in name.split("_")[1:])
        return self.__dict__["capabilities"].get(camel)


class UiAutomator2Options(AppiumOptions):
    _platform = "Android"


class XCUITestOptions(AppiumOptions):
    _platform = "iOS"


def _record(*event):
    if len(_JOURNAL) < 2000:
        _JOURNAL.append(list(event))


class WebElement:
    def __init__(self, driver, el, node, version):
        self._driver, self._el, self._node, self._version = driver, el, node, version

    def _live(self):
        if self._version != self._driver._version:
            raise StaleElementReferenceException("stale element reference: the screen changed since this element was found. Find it again.")

    @property
    def id(self):
        return self._node.id

    @property
    def tag_name(self):
        return self._el.tag

    @property
    def text(self):
        self._live()
        _record("text", self._node.id)
        if self._driver._platform == "android":
            return self._el.get("text") or ""
        return self._el.get("value") if self._node.kind == "input" else (self._el.get("label") or "")

    def get_attribute(self, name):
        self._live()
        alias = {"resourceId": "resource-id", "contentDescription": "content-desc", "content-desc": "content-desc"}
        v = self._el.get(alias.get(name, name))
        if name == "displayed":
            v = self._el.get("displayed") or self._el.get("visible")
        return v

    def is_displayed(self):
        self._live()
        return (self._el.get("displayed") or self._el.get("visible")) == "true"

    def is_enabled(self):
        self._live()
        return self._el.get("enabled") == "true"

    def is_selected(self):
        self._live()
        return bool(self._node.checked)

    def click(self):
        self._live()
        if not self.is_displayed():
            raise ElementNotInteractableException("element not interactable: it is not displayed on screen")
        _record("click", self._node.id or self._node.text)
        self._driver._tap(self._node)

    tap = click

    def send_keys(self, *value):
        self._live()
        if self._node.kind != "input":
            raise ElementNotInteractableException("element not interactable: you can only type into text fields")
        text = "".join(str(v) for v in value)
        _record("type", self._node.id)
        self._driver._device.type_into(self._node, text)

    def clear(self):
        self._live()
        self._driver._device.clear(self._node)

    @property
    def location(self):
        return {"x": int(self._el.get("x") or 0), "y": int(self._el.get("y") or self._bounds()[1])}

    @property
    def size(self):
        b = self._bounds()
        return {"width": b[2] - b[0], "height": b[3] - b[1]}

    def _bounds(self):
        import re as _re
        nums = [int(n) for n in _re.findall(r"\d+", self._el.get("bounds") or "0 0 0 0")]
        return nums if len(nums) == 4 else [0, 0, 0, 0]

    def find_element(self, by="id", value=None):
        found = self.find_elements(by, value)
        if not found:
            raise NoSuchElementException(f"No element inside {self._node.id or self._el.tag} matches {by}={value!r}")
        return found[0]

    def find_elements(self, by="id", value=None):
        self._live()
        return self._driver._find(by, value, scope=self._el)

    def __repr__(self):
        return f"<WebElement {self._el.tag} id={self._node.id!r}>"


class Remote:
    def __init__(self, command_executor="http://127.0.0.1:4723", options=None, desired_capabilities=None, **kwargs):
        caps = dict(getattr(options, "capabilities", None) or desired_capabilities or {})
        platform = str(caps.get("platformName", "")).lower()
        if platform not in ("android", "ios"):
            raise InvalidArgumentException("Pass options=UiAutomator2Options() (Android) or XCUITestOptions() (iOS), "
                                           "or set the platformName capability.")
        self._platform = platform
        self._device = mobile_device.Device(platform=platform)
        self._version = 0
        self.capabilities = caps
        self.command_executor = command_executor
        _DRIVERS.append(self)
        _record("session", platform)

    # ── finding ─────────────────────────────────────────────────────────────
    def _find(self, by, value, scope=None):
        if by == "name":
            by = "accessibility id"
        if by == "-ios class chain":
            raise InvalidSelectorException("-ios class chain isn't supported on the simulated device; use -ios predicate string.")
        try:
            pairs, self._parents = self._device.locate(by, value or "")
        except LocatorError as e:
            raise InvalidSelectorException(str(e)) from None
        if scope is not None:
            inside = set(scope.iter())
            pairs = [(el, n) for el, n in pairs if el in inside and el is not scope]
        _record("find", by, value, len(pairs))
        return [WebElement(self, el, n, self._version) for el, n in pairs]

    def find_element(self, by="id", value=None):
        found = self._find(by, value)
        if not found:
            raise NoSuchElementException(f"An element could not be located on the page using the given search parameters "
                                         f"({by}={value!r}). Current screen: {self._device.screen_name()}")
        return found[0]

    def find_elements(self, by="id", value=None):
        return self._find(by, value)

    def _tap(self, node):
        self._device.tap(node, self._parents)
        self._version += 1

    # ── device ──────────────────────────────────────────────────────────────
    @property
    def page_source(self):
        return self._device.source()[0]

    def back(self):
        if self._platform != "android":
            raise WebDriverException("iOS has no back button: tap the app's own back control.")
        _record("back")
        self._device.device("back")
        self._version += 1

    @property
    def orientation(self):
        return self._device.state.orientation.upper()

    @orientation.setter
    def orientation(self, value):
        value = str(value).upper()
        if value not in ("PORTRAIT", "LANDSCAPE"):
            raise InvalidArgumentException("orientation must be 'PORTRAIT' or 'LANDSCAPE'")
        _record("orientation", value)
        if value.lower() != self._device.state.orientation:
            self._device.device("rotate")
            self._version += 1

    def background_app(self, seconds=1):
        _record("background", seconds)
        self._device.device("background")
        if seconds is None or seconds >= 0:
            self._device.device("resume")
        self._version += 1

    def activate_app(self, app_id=None):
        _record("activate")
        if self._device.state.backgrounded:
            self._device.device("resume")
            self._version += 1

    def terminate_app(self, app_id=None, **kwargs):
        _record("terminate")
        self._device.device("background")
        self._version += 1
        return True

    @property
    def network_connection(self):
        return 6 if self._device.state.online else 0

    def set_network_connection(self, connection_type):
        if self._platform != "android":
            raise WebDriverException("set_network_connection is Android-only.")
        online = int(connection_type) != 0
        _record("network", online)
        if online != self._device.state.online:
            self._device.device("network")
            self._version += 1
        return self.network_connection

    @property
    def current_activity(self):
        return "." + self._device.screen_name().title().replace("_", "") + "Activity"

    @property
    def current_package(self):
        return mobile_app.APP and "com.quickbite.app"

    def implicitly_wait(self, seconds):
        pass

    def hide_keyboard(self, *args, **kwargs):
        pass

    def is_keyboard_shown(self):
        return False

    def get_screenshot_as_png(self):
        raise WebDriverException("Screenshots aren't available on the simulated device; assert on elements or driver.page_source.")

    get_screenshot_as_file = save_screenshot = get_screenshot_as_base64 = lambda self, *a, **k: Remote.get_screenshot_as_png(self)

    def execute_script(self, script, *args):
        raise WebDriverException(f"{script!r} isn't available on the simulated device.")

    def quit(self):
        _record("quit")

    def __repr__(self):
        return f"<appium.webdriver.Remote simulated {self._platform} QuickBite>"


class WebDriverWait:
    def __init__(self, driver, timeout, poll_frequency=0.5, ignored_exceptions=None):
        self._driver, self._timeout = driver, timeout

    def until(self, method, message=""):
        # The simulated phone has no animations or network delay, so a condition that isn't true now never will be.
        try:
            value = method(self._driver)
        except (NoSuchElementException, StaleElementReferenceException):
            value = None
        if value:
            return value
        raise TimeoutException(message or f"Condition not met (waited up to {self._timeout}s on the simulated device)")

    def until_not(self, method, message=""):
        try:
            value = method(self._driver)
        except (NoSuchElementException, StaleElementReferenceException):
            return True
        if not value:
            return True
        raise TimeoutException(message or "Condition still true")


def _ec():
    def presence_of_element_located(locator):
        return lambda d: d.find_element(*locator)

    def visibility_of_element_located(locator):
        def check(d):
            el = d.find_element(*locator)
            return el if el.is_displayed() else False
        return check

    def element_to_be_clickable(locator):
        def check(d):
            el = d.find_element(*locator) if isinstance(locator, tuple) else locator
            return el if el.is_displayed() and el.is_enabled() else False
        return check

    def invisibility_of_element_located(locator):
        def check(d):
            found = d.find_elements(*locator)
            return not found or not found[0].is_displayed()
        return check

    def text_to_be_present_in_element(locator, text):
        return lambda d: text in d.find_element(*locator).text

    def presence_of_all_elements_located(locator):
        return lambda d: d.find_elements(*locator) or False

    return dict(presence_of_element_located=presence_of_element_located, visibility_of_element_located=visibility_of_element_located,
                element_to_be_clickable=element_to_be_clickable, invisibility_of_element_located=invisibility_of_element_located,
                text_to_be_present_in_element=text_to_be_present_in_element, presence_of_all_elements_located=presence_of_all_elements_located)


_exc = dict(WebDriverException=WebDriverException, NoSuchElementException=NoSuchElementException,
            InvalidSelectorException=InvalidSelectorException, StaleElementReferenceException=StaleElementReferenceException,
            ElementNotInteractableException=ElementNotInteractableException, TimeoutException=TimeoutException,
            InvalidArgumentException=InvalidArgumentException)
_module("appium")
_module("appium.webdriver", Remote=Remote, WebElement=WebElement)
_module("appium.webdriver.webdriver", WebDriver=Remote)
_module("appium.webdriver.webelement", WebElement=WebElement)
_module("appium.webdriver.common")
_module("appium.webdriver.common.appiumby", AppiumBy=AppiumBy)
_module("appium.options")
_module("appium.options.common", AppiumOptions=AppiumOptions)
_module("appium.options.android", UiAutomator2Options=UiAutomator2Options)
_module("appium.options.ios", XCUITestOptions=XCUITestOptions)
_module("selenium")
_module("selenium.common", **_exc)
_module("selenium.common.exceptions", **_exc)
_module("selenium.webdriver")
_module("selenium.webdriver.common")
_module("selenium.webdriver.common.by", By=By)
_module("selenium.webdriver.support")
_module("selenium.webdriver.support.wait", WebDriverWait=WebDriverWait)
_module("selenium.webdriver.support.ui", WebDriverWait=WebDriverWait)
_module("selenium.webdriver.support.expected_conditions", **_ec())


def pytest_unconfigure(config):
    out = []
    for d in _DRIVERS:
        s = d._device.state
        out.append({"platform": d._platform, "screen": d._device.screen_name(), "logged_in": s.logged_in, "perms": s.perms,
                    "dialog": s.dialog, "cart": sum(s.cart.values()), "orders": len(s.orders), "orientation": s.orientation,
                    "online": s.online, "query": s.query})
    sys.stdout.write("\n@@JOURNAL@@NONCE@@" + json.dumps({"drivers": out, "events": _JOURNAL}) + "\n")
    sys.stdout.flush()
'''



def files_for(tests: str, nonce: str) -> dict:
    files = {name: (HERE / src).read_text() for name, src in SOURCES.items()}
    files["conftest.py"] = CONFTEST.replace("@@NONCE@@", nonce)
    files["test_mobile.py"] = tests
    return files


def _journal(stdout: str, nonce: str) -> tuple[str, dict | None]:
    marker = f"@@JOURNAL{nonce}"
    journal = None
    keep = []
    for line in stdout.splitlines():
        if line.startswith(marker):
            try:
                journal = json.loads(line[len(marker):])
            except ValueError:
                journal = None
        else:
            keep.append(line)
    return "\n".join(keep).strip(), journal


async def run_tests(code: str) -> dict:
    """Runs a learner's Appium tests. Returns status, output, counts and the device journal (for task checks)."""
    from ...challenges.grade import _count, check_test_file

    problem = check_test_file(code, "appium", extra_allowed=ALLOWED)
    if problem:
        return {"status": "invalid", "message": problem, "output": "", "passed": 0, "failed": 0, "duration_ms": 0, "journal": None}
    nonce = secrets.token_hex(8)
    res = await run_job({"kind": "pytest", "files": files_for(code, nonce), "main": "test_mobile.py",
                         "limits": {"wall_s": 20, "cpu_s": 15}})
    stdout, journal = _journal(res["stdout"], nonce)
    passed, failed = _count(stdout)
    status = {"ok": "passed", "error": "failed"}.get(res["status"], res["status"])
    if res["status"] == "error" and not passed and not failed:
        status = "error"
    output = re.sub(r"\n{3,}", "\n\n", (stdout + "\n" + res["stderr"]).strip())[-12000:]
    return {"status": status, "message": None, "output": output, "passed": passed, "failed": failed,
            "duration_ms": res["duration_ms"], "journal": journal}
