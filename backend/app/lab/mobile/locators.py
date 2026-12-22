"""Appium locator strategies, evaluated against the simulated device's page source."""
import re

from lxml import etree

STRATEGIES = ["id", "accessibility id", "xpath", "class name", "-android uiautomator", "-ios predicate string"]


class LocatorError(Exception):
    pass


def _uiautomator(root, value: str):
    v = value.strip()
    if not v.startswith("new UiSelector()"):
        raise LocatorError('UiAutomator selectors start with new UiSelector(), e.g. new UiSelector().text("Sign in")')
    calls = re.findall(r'\.(\w+)\(\s*(?:"((?:[^"\\]|\\.)*)"|(\d+)|(true|false))\s*\)', v)
    rest = re.sub(r'\.(\w+)\(\s*(?:"((?:[^"\\]|\\.)*)"|(\d+)|(true|false))\s*\)', "", v[len("new UiSelector()"):]).strip().rstrip(";")
    if rest:
        raise LocatorError(f"Couldn't read this part of the selector: {rest[:60]}")
    tests, instance = [], None
    attr = {"text": "text", "resourceId": "resource-id", "description": "content-desc", "className": "class"}
    for name, s, num, flag in calls:
        if name in attr:
            tests.append(lambda el, a=attr[name], s=s: el.get(a) == s)
        elif name in ("textContains", "descriptionContains"):
            a = "text" if name.startswith("text") else "content-desc"
            tests.append(lambda el, a=a, s=s: s in (el.get(a) or ""))
        elif name in ("textStartsWith", "descriptionStartsWith"):
            a = "text" if name.startswith("text") else "content-desc"
            tests.append(lambda el, a=a, s=s: (el.get(a) or "").startswith(s))
        elif name == "resourceIdMatches" or name == "textMatches":
            a = "resource-id" if name.startswith("resource") else "text"
            try:
                rx = re.compile(s)
            except re.error as e:
                raise LocatorError(f"Bad regular expression in {name}: {e}") from e
            tests.append(lambda el, a=a, rx=rx: rx.fullmatch(el.get(a) or "") is not None)
        elif name in ("clickable", "enabled", "checked", "checkable", "scrollable") and flag:
            tests.append(lambda el, a=name, f=flag: el.get(a) == f)
        elif name == "instance" and num:
            instance = int(num)
        else:
            raise LocatorError(f"UiSelector().{name}(…) isn't supported in the lab")
    found = [el for el in root.iter() if el.get("class") and all(t(el) for t in tests)]
    if instance is not None:
        return found[instance:instance + 1]
    return found


_PRED = re.compile(r"""^\s*(\w+)\s*(==|!=|CONTAINS|BEGINSWITH|ENDSWITH|LIKE)(\[c\])?\s*(?:'([^']*)'|"([^"]*)"|(\d+|true|false|TRUE|FALSE))\s*$""")


def _predicate(root, value: str):
    parts = re.split(r"\s+(?:AND|&&)\s+", value.strip())
    if any(re.search(r"\s(OR|\|\|)\s", p) for p in parts):
        raise LocatorError("OR isn't supported in the lab: use separate lookups")
    tests = []
    for p in parts:
        m = _PRED.match(p)
        if not m:
            raise LocatorError(f"Couldn't read the condition {p.strip()[:60]!r}. Try name == 'login' or label CONTAINS 'Add'")
        attr, op, ci, q1, q2, lit = m.groups()
        want = q1 if q1 is not None else q2 if q2 is not None else lit.lower()
        if attr == "type" and op == "==":
            pass
        elif attr not in ("name", "label", "value", "type", "enabled", "visible", "accessible"):
            raise LocatorError(f"{attr} isn't an attribute in this page source")
        fold = (lambda x: x.lower()) if ci else (lambda x: x)

        def test(el, attr=attr, op=op, want=want, fold=fold):
            got = fold(el.get(attr) or "")
            w = fold(want)
            return {"==": got == w, "!=": got != w, "CONTAINS": w in got, "BEGINSWITH": got.startswith(w),
                    "ENDSWITH": got.endswith(w), "LIKE": re.fullmatch(re.escape(w).replace(r"\*", ".*").replace(r"\?", "."), got) is not None}[op]
        tests.append(test)
    return [el for el in root.iter() if el.get("type") and el.tag != "XCUIElementTypeApplication" and all(t(el) for t in tests)]


def find(root, platform: str, strategy: str, value: str) -> list:
    """Elements matching a locator, in document order."""
    value = value or ""
    if not value.strip():
        raise LocatorError("Enter a locator value")
    if strategy == "id":
        if platform == "android":
            return [el for el in root.iter() if el.get("resource-id") and (el.get("resource-id") == value or el.get("resource-id").endswith(":id/" + value))]
        return [el for el in root.iter() if el.get("type") and el.get("name") == value]
    if strategy == "accessibility id":
        if platform == "android":
            return [el for el in root.iter() if el.get("content-desc") == value]
        return [el for el in root.iter() if el.get("type") and el.get("name") == value]
    if strategy == "class name":
        return [el for el in root.iter() if el.tag == value]
    if strategy == "xpath":
        try:
            found = root.xpath(value)
        except etree.XPathError as e:
            raise LocatorError(f"Invalid XPath: {e}") from e
        if not isinstance(found, list) or any(not isinstance(f, etree._Element) for f in found):
            raise LocatorError("The XPath must select elements, not text or attributes")
        return [f for f in found if f.tag not in ("hierarchy", "AppiumAUT")]
    if strategy == "-android uiautomator":
        if platform != "android":
            raise LocatorError("-android uiautomator only works on Android")
        return _uiautomator(root, value)
    if strategy == "-ios predicate string":
        if platform != "ios":
            raise LocatorError("-ios predicate string only works on iOS")
        return _predicate(root, value)
    raise LocatorError(f"Unknown strategy {strategy!r}. Use one of: {', '.join(STRATEGIES)}")


def xpath_of(el) -> str:
    """An absolute XPath to the element, for the inspector."""
    return el.getroottree().getpath(el)
