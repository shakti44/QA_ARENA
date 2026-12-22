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
SOURCES = {"mobile_ui.py": "ui.py", "mobile_app.py": "quickbite.py", "mobile_kit.py": "touchkit.py",
           "mobile_locators.py": "locators.py", "mobile_device.py": "device.py"}
ALLOWED = ["appium", "selenium", "time", "re"]

CONFTEST = r'''import json
import re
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
class NoAlertPresentException(WebDriverException): pass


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
    def __init__(self, driver, el, node, version, parents=None):
        self._driver, self._el, self._node, self._version = driver, el, node, version
        self._parents = parents or {}
        driver._seq += 1
        self._token = f"{driver._seq:08d}-{node.params.get('gid') or node.id or el.tag}"
        driver._elements[self._token] = self

    def _live(self):
        if self._version != self._driver._version:
            raise StaleElementReferenceException("stale element reference: the screen changed since this element was found. Find it again.")

    @property
    def id(self):
        """An opaque element id, like Appium's: pass it as elementId to mobile: commands."""
        return self._token

    def _center(self):
        b = mobile_device.bounds_of(self._el) or [0, 0, 0, 0]
        return (b[0] + b[2]) / 2, (b[1] + b[3]) / 2

    @property
    def rect(self):
        b = mobile_device.bounds_of(self._el) or [0, 0, 0, 0]
        return {"x": b[0], "y": b[1], "width": b[2] - b[0], "height": b[3] - b[1]}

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
        if self._node.kind in ("picker", "seekbar"):
            text = "".join(str(v) for v in value)
            if self._driver._platform != "ios":
                raise ElementNotInteractableException("On Android, tap a spinner and choose an option, or drag a SeekBar; "
                                                      "send_keys sets picker wheels and sliders on iOS only.")
            _record("set", self._node.id, text)
            if not self._driver._device.set_value(self._node, text):
                raise InvalidArgumentException(f"{text!r} isn't a valid value for this {self._el.tag}")
            self._driver._version += 1
            return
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
        return {"x": self.rect["x"], "y": self.rect["y"]}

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
        cap = lambda k: str(caps.get(k) or caps.get("appium:" + k) or "")  # noqa: E731
        wanted = " ".join([cap("appPackage"), cap("bundleId"), cap("app")]).lower()
        app = "touchkit" if "touchkit" in wanted else "quickbite"
        self._device = mobile_device.Device(platform=platform, app=app)
        self._version = 0
        self._seq = 0
        self._elements = {}
        self._parents = {}
        self.switch_to = _SwitchTo(self)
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
            scrollable = _SCROLLABLE.match(value or "") if by == "-android uiautomator" else None
            if scrollable:
                if self._platform != "android":
                    raise LocatorError("UiScrollable only works on Android")
                pairs, self._parents = self._device.scroll_until(by, scrollable.group(1))
                self._version += 1
            else:
                pairs, self._parents = self._device.locate(by, value or "")
        except LocatorError as e:
            raise InvalidSelectorException(str(e)) from None
        if scope is not None:
            inside = set(scope.iter())
            pairs = [(el, n) for el, n in pairs if el in inside and el is not scope]
        _record("find", by, value, len(pairs))
        return [WebElement(self, el, n, self._version, self._parents) for el, n in pairs]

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
        _record("hide_keyboard")
        if not self._device.hide_keyboard():
            raise WebDriverException("The keyboard isn't open, so there's nothing to hide.")
        self._version += 1

    def is_keyboard_shown(self):
        return self._device.keyboard_shown()

    # ── gestures ────────────────────────────────────────────────────────────
    def _element(self, ref):
        if isinstance(ref, WebElement):
            ref._live()
            return ref
        if isinstance(ref, dict):  # {"ELEMENT": id} or W3C element reference
            ref = ref.get("ELEMENT") or next(iter(ref.values()), None)
        el = self._elements.get(str(ref))
        if el is None:
            raise InvalidArgumentException(f"No element with id {ref!r}: pass el.id of an element you found.")
        el._live()
        return el

    def _apply(self, kind, node, parents, **info):
        _record("gesture", kind, node.params.get("gid") or node.id, info.get("dir") or info.get("to") or info.get("fraction"))
        res = self._device.gesture(kind, node, parents, **info)
        self._version += 1
        return res

    def _at(self, x, y):
        hit = self._device.element_at(x, y)
        if hit is None:
            raise InvalidArgumentException(f"There is no element at ({x:.0f}, {y:.0f}) on the screen.")
        return hit

    def _from_to(self, start, end, hold=0.0):
        """A finger touching down at start and lifting at end, after holding for `hold` seconds."""
        (x0, y0), (x1, y1) = start, end
        _, node, parents = self._at(x0, y0)
        dx, dy = x1 - x0, y1 - y0
        if abs(dx) < 20 and abs(dy) < 20:
            if hold >= 0.5:
                return self._apply("longpress", node, parents)
            _record("click", node.id or node.text)
            self._tap(node)
            return None
        chain = [node]
        while parents.get(id(chain[-1])) is not None:
            chain.append(parents[id(chain[-1])])
        draggable = next((n for n in chain if "drag" in (n.gesture or "")), None)
        if draggable is not None:
            if draggable.kind == "seekbar":
                b = self._bounds_of(draggable)
                return self._apply("drag", draggable, parents, fraction=max(0.0, min(1.0, (x1 - b[0]) / max(1, b[2] - b[0]))))
            hit = self._device.element_at(x1, y1)
            zone = None
            if hit is not None:
                n, ps = hit[1], hit[2]
                while n is not None and not n.drop:
                    n = ps.get(id(n))
                zone = n.drop if n is not None else None
            return self._apply("drag", draggable, parents, to=zone or "")
        direction = ("left" if dx < 0 else "right") if abs(dx) > abs(dy) else ("up" if dy < 0 else "down")
        return self._apply("swipe", node, parents, dir=direction)

    def _bounds_of(self, node):
        _, tree, nodes = self._device.source()
        for el, n in nodes.items():
            if n is node or (n.id == node.id and n.kind == node.kind):
                return mobile_device.bounds_of(el)
        return [0, 0, 1, 1]

    def swipe(self, start_x, start_y, end_x, end_y, duration=0):
        self._from_to((start_x, start_y), (end_x, end_y))
        return self

    flick = swipe

    def tap(self, positions, duration=None):
        x, y = positions[0]
        self._from_to((x, y), (x, y), hold=(duration or 0) / 1000)
        return self

    def drag_and_drop(self, origin_el, destination_el, pause=None):
        self._from_to(self._element(origin_el)._center(), self._element(destination_el)._center(), hold=1)
        return self

    def scroll(self, origin_el, destination_el, duration=None):
        self._from_to(self._element(origin_el)._center(), self._element(destination_el)._center())
        return self

    def execute_script(self, script, *args):
        name = str(script).strip()
        params = args[0] if args and isinstance(args[0], dict) else {}
        handler = _MOBILE.get((self._platform, name)) or _MOBILE.get(("any", name))
        if handler is None:
            raise WebDriverException(f"{name!r} isn't available on the simulated {self._platform} device. "
                                     f"Supported: {', '.join(sorted(k[1] for k in _MOBILE if k[0] in (self._platform, 'any')))}")
        return handler(self, params)

    execute = execute_script

    def get_screenshot_as_png(self):
        raise WebDriverException("Screenshots aren't available on the simulated device; assert on elements or driver.page_source.")

    get_screenshot_as_file = save_screenshot = get_screenshot_as_base64 = lambda self, *a, **k: Remote.get_screenshot_as_png(self)

    def quit(self):
        _record("quit")

    def __repr__(self):
        return f"<appium.webdriver.Remote simulated {self._platform} QuickBite>"


def _target(d, p):
    """(node, parents, center) from elementId/element or x/y (or left/top/width/height) gesture arguments."""
    ref = p.get("elementId", p.get("element"))
    if ref is not None:
        el = d._element(ref)
        return el._node, el._parents, el._center()
    if "x" in p and "y" in p:
        _, n, ps = d._at(float(p["x"]), float(p["y"]))
        return n, ps, (float(p["x"]), float(p["y"]))
    if "left" in p:
        x, y = float(p["left"]) + float(p.get("width", 0)) / 2, float(p["top"]) + float(p.get("height", 0)) / 2
        _, n, ps = d._at(x, y)
        return n, ps, (x, y)
    raise InvalidArgumentException("Pass elementId (el.id), or x and y, or left/top/width/height.")


_FLIP = {"up": "down", "down": "up", "left": "right", "right": "left"}


def _direction(p, key="direction"):
    v = str(p.get(key, "")).lower()
    if v not in _FLIP:
        raise InvalidArgumentException(f"{key} must be one of up, down, left, right")
    return v


def _scroll_android(d, p):
    node, ps, _ = _target(d, p)
    res = d._apply("swipe", node, ps, dir=_FLIP[_direction(p)])  # scroll down = the finger moves up
    return bool(res and res.get("more"))


def _swipe(d, p):
    node, ps, _ = _target(d, p)
    d._apply("swipe", node, ps, dir=_direction(p))


def _long(d, p):
    node, ps, _ = _target(d, p)
    d._apply("longpress", node, ps)


def _click(d, p):
    node, ps, _ = _target(d, p)
    _record("click", node.id or node.text)
    d._tap(node)


def _drag_android(d, p):
    node, ps, start = _target(d, p)
    if "endX" not in p or "endY" not in p:
        raise InvalidArgumentException("mobile: dragGesture needs endX and endY")
    d._from_to(start, (float(p["endX"]), float(p["endY"])), hold=1)


def _drag_ios(d, p):
    for k in ("fromX", "fromY", "toX", "toY"):
        if k not in p:
            raise InvalidArgumentException("mobile: dragFromToForDuration needs fromX, fromY, toX and toY")
    d._from_to((float(p["fromX"]), float(p["fromY"])), (float(p["toX"]), float(p["toY"])), hold=float(p.get("duration", 1)))


def _scroll_ios(d, p):
    if "predicateString" in p or "name" in p:
        strategy, value = ("-ios predicate string", p["predicateString"]) if "predicateString" in p else ("accessibility id", p["name"])
        found, d._parents = d._device.scroll_until(strategy, value, str(p.get("direction", "down")).lower())
        d._version += 1
        if not found:
            raise NoSuchElementException(f"Scrolled to the end without finding {value!r}")
        return None
    node, ps, _ = _target(d, p)
    d._apply("swipe", node, ps, dir=_FLIP[_direction(p)])


def _alert_ios(d, p):
    action = str(p.get("action", ""))
    if action == "getButtons":
        dlg = d._device.alert()
        if dlg is None:
            raise WebDriverException("No alert is open")
        return [n.text for n in mobile_device._walk(dlg) if n.kind == "button"]
    if action not in ("accept", "dismiss"):
        raise InvalidArgumentException("action must be accept, dismiss or getButtons")
    _SwitchTo(d).alert.accept() if action == "accept" else _SwitchTo(d).alert.dismiss()


def _hide(d, p):
    d.hide_keyboard()


_MOBILE = {
    ("android", "mobile: scrollGesture"): _scroll_android, ("android", "mobile: swipeGesture"): _swipe,
    ("android", "mobile: longClickGesture"): _long, ("android", "mobile: clickGesture"): _click,
    ("android", "mobile: dragGesture"): _drag_android, ("android", "mobile: hideKeyboard"): _hide,
    ("android", "mobile: acceptAlert"): lambda d, p: _SwitchTo(d).alert.accept(),
    ("android", "mobile: dismissAlert"): lambda d, p: _SwitchTo(d).alert.dismiss(),
    ("ios", "mobile: scroll"): _scroll_ios, ("ios", "mobile: swipe"): _swipe, ("ios", "mobile: touchAndHold"): _long,
    ("ios", "mobile: tap"): _click, ("ios", "mobile: dragFromToForDuration"): _drag_ios, ("ios", "mobile: alert"): _alert_ios,
    ("ios", "mobile: hideKeyboard"): _hide,
}
_SCROLLABLE = re.compile(r"^\s*new UiScrollable\(\s*new UiSelector\(\)\.scrollable\(true\)(?:\.instance\(0\))?\s*\)"
                         r"\.scrollIntoView\(\s*(new UiSelector\(\).*)\)\s*;?\s*$", re.S)


class _Alert:
    def __init__(self, driver):
        self._d = driver
        if driver._device.alert() is None:
            raise NoAlertPresentException("no such alert: no alert is open")

    @property
    def text(self):
        dlg = self._d._device.alert()
        return "\n".join(n.text for n in mobile_device._walk(dlg) if n.kind in ("header", "text") and n.text)

    def accept(self):
        _record("alert", "accept")
        if not self._d._device.answer_alert(True):
            raise NoAlertPresentException("no such alert")
        self._d._version += 1

    def dismiss(self):
        _record("alert", "dismiss")
        if not self._d._device.answer_alert(False):
            raise NoAlertPresentException("no such alert")
        self._d._version += 1


class _SwitchTo:
    def __init__(self, driver):
        self._d = driver

    @property
    def alert(self):
        return _Alert(self._d)


class PointerInput:
    def __init__(self, kind="touch", name="finger"):
        self.kind, self.name = kind, name


class _PointerActions:
    def __init__(self, driver):
        self._d = driver
        self._events = []

    def move_to_location(self, x, y, duration=None):
        self._events.append(("move", (float(x), float(y))))
        return self

    def move_to(self, element, x=0, y=0, duration=None):
        cx, cy = self._d._element(element)._center()
        self._events.append(("move", (cx + x, cy + y)))
        return self

    def pointer_down(self, button=0, **kwargs):
        self._events.append(("down", None))
        return self

    def pointer_up(self, button=0):
        self._events.append(("up", None))
        return self

    release = pointer_up

    def click(self, element=None, button=0):
        if element is not None:
            self.move_to(element)
        return self.pointer_down().pointer_up()

    def click_and_hold(self, element=None, button=0):
        if element is not None:
            self.move_to(element)
        return self.pointer_down()

    def pause(self, duration=0):
        self._events.append(("pause", float(duration)))
        return self

    def perform(self):
        pos, start, hold, moved = None, None, 0.0, False
        for kind, val in self._events:
            if kind == "move":
                if start is not None:
                    moved = True
                pos = val
            elif kind == "pause" and start is not None and not moved:
                hold += val
            elif kind == "down":
                if pos is None:
                    raise InvalidArgumentException("Move the pointer to a location or element before pointer_down()")
                start, hold, moved = pos, 0.0, False
            elif kind == "up" and start is not None:
                self._d._from_to(start, pos, hold)
                start = None
        self._events = []


class ActionBuilder:
    def __init__(self, driver, mouse=None, keyboard=None, wheel=None, duration=250):
        self.pointer_action = _PointerActions(driver)

    def perform(self):
        self.pointer_action.perform()


class ActionChains:
    def __init__(self, driver, duration=250, devices=None):
        self._d = driver
        self.w3c_actions = ActionBuilder(driver)

    def _p(self):
        return self.w3c_actions.pointer_action

    def click(self, on_element=None):
        self._p().click(on_element)
        return self

    def click_and_hold(self, on_element=None):
        self._p().click_and_hold(on_element)
        return self

    def move_to_element(self, to_element):
        self._p().move_to(to_element)
        return self

    def move_by_offset(self, xoffset, yoffset):
        last = next((v for k, v in reversed(self._p()._events) if k == "move"), (0, 0))
        self._p().move_to_location(last[0] + xoffset, last[1] + yoffset)
        return self

    def pause(self, seconds):
        self._p().pause(seconds)
        return self

    def release(self, on_element=None):
        if on_element is not None:
            self._p().move_to(on_element)
        self._p().pointer_up()
        return self

    def drag_and_drop(self, source, target):
        return self.click_and_hold(source).pause(1).move_to_element(target).release()

    def perform(self):
        self.w3c_actions.perform()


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
            InvalidArgumentException=InvalidArgumentException, NoAlertPresentException=NoAlertPresentException)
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
_module("selenium.webdriver.common.action_chains", ActionChains=ActionChains)
_module("selenium.webdriver.common.actions")
_module("selenium.webdriver.common.actions.interaction", POINTER_TOUCH="touch", POINTER_MOUSE="mouse", POINTER_PEN="pen")
_module("selenium.webdriver.common.actions.action_builder", ActionBuilder=ActionBuilder)
_module("selenium.webdriver.common.actions.pointer_input", PointerInput=PointerInput)
_module("selenium.webdriver", ActionChains=ActionChains)


def pytest_unconfigure(config):
    out = []
    for d in _DRIVERS:
        s = d._device.state
        g = lambda k, default=None: getattr(s, k, default)  # noqa: E731
        out.append({"app": d._device.app.APP, "platform": d._platform, "screen": d._device.screen_name(),
                    "logged_in": g("logged_in", False), "perms": g("perms", {}), "dialog": s.dialog,
                    "cart": sum(g("cart", {}).values()), "orders": len(g("orders", [])), "orientation": s.orientation,
                    "online": s.online, "query": g("query", "")})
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
