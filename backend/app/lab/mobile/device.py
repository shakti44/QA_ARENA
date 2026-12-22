"""A simulated phone running one practice app (QuickBite or TouchKit). The web view and Appium-style scripts both
drive this one class, so a tap through the phone frame and driver.find_element(...).click() do the same thing."""
import re
from urllib.parse import parse_qsl, urlsplit

try:
    from . import quickbite, touchkit
    from .locators import find
    from .ui import page_source
except ImportError:  # inside the sandbox the files sit side by side
    import mobile_app as quickbite
    import mobile_kit as touchkit
    from mobile_locators import find
    from mobile_ui import page_source

APPS = {quickbite.APP: quickbite, touchkit.APP: touchkit}


class _NoTracking:
    def trip(self, app_name, bug):
        pass


class Device:
    def __init__(self, ws=None, platform: str = "android", app: str = quickbite.APP):
        self.ws = ws or _NoTracking()
        self.app = APPS[app]
        self.state = self.app.State(platform=platform)
        self.typed: dict[str, str] = {}  # input id -> text typed on the current screen

    # ── what's on screen ────────────────────────────────────────────────────
    def roots(self):
        s = self.state
        if s.backgrounded:
            return None, "Home screen", None, None
        root, title = self.app.screen(self.ws, s)
        if self.typed:
            for n in _walk(root):
                if n.kind == "input" and n.id in self.typed:
                    n.value = self.typed[n.id]
        return root, title, self.app.tabbar(s), self.app.dialog(s)

    def source(self):
        root, _, tabs, dlg = self.roots()
        return page_source([root, tabs, dlg], self.state.platform, self.state.orientation,
                           getattr(self.app, "PACKAGE", "com.quickbite.app"), getattr(self.app, "LABEL", "QuickBite"))

    def screen_name(self) -> str:
        return "background" if self.state.backgrounded else self.state.top[0]

    # ── app input ───────────────────────────────────────────────────────────
    def _changed(self, before):
        if (self.state.top, self.state.dialog) != before:
            self.typed = {}

    def act(self, name: str, form: dict):
        if self.state.backgrounded:
            return
        before = (self.state.top, self.state.dialog)
        self.app.act(self.ws, self.state, name, form)
        self.typed = {}
        self._changed(before)

    def open(self, href: str):
        """Follow an in-app link such as /go/restaurant?id=1 or /tab/cart."""
        if self.state.backgrounded:
            return
        before = (self.state.top, self.state.dialog)
        parts = urlsplit(href)
        bits = [b for b in parts.path.split("/") if b]
        params = dict(parse_qsl(parts.query))
        if len(bits) == 2 and bits[0] == "go":
            self.app.go(self.state, bits[1], params)
        elif len(bits) == 2 and bits[0] == "tab":
            self.app.tab(self.state, bits[1])
        self._changed(before)

    def device(self, action: str) -> str | None:
        before = (self.state.top, self.state.dialog)
        err = self.app.device(self.ws, self.state, action)
        self._changed(before)
        return err

    # ── element actions (for drivers) ───────────────────────────────────────
    def tap(self, node, parents: dict):
        s = self.state
        if s.backgrounded or not node.visible or not node.enabled:
            return
        if node.covered:
            return  # hidden behind the keyboard
        if s.dialog and not (node.system or node.modal):
            return  # the dialog covers the app
        if node.kind == "item" and not node.href:
            return
        if node.href:
            self.open(node.href)
        elif node.kind in ("button", "switch", "checkbox", "picker") and node.action:
            params = {k: str(v) for k, v in node.params.items() if k != "style"}
            self.act(node.action, params)
        elif node.kind == "button":
            form = parents.get(id(node))
            while form is not None and form.kind != "form":
                form = parents.get(id(form))
            if form is not None:
                values = {n.name or n.id: (n.value or "") for n in _walk(form) if n.kind == "input"}
                values.update({k: str(v) for k, v in form.params.items()})
                self.act(form.action, values)

    def type_into(self, node, text: str):
        if node.kind == "input" and node.visible and node.enabled and not self.state.dialog and not self.state.backgrounded:
            self.typed[node.id] = (node.value or "") + text
            if hasattr(self.state, "keyboard"):
                self.state.keyboard = True  # typing opens the on-screen keyboard

    def keyboard_shown(self) -> bool:
        return bool(getattr(self.state, "keyboard", False))

    def hide_keyboard(self) -> bool:
        """Closes the keyboard and keeps what was typed. False if it wasn't open."""
        if not self.keyboard_shown():
            return False
        self.state.keyboard = False
        return True

    def set_value(self, node, text: str) -> bool:
        """send_keys on a picker wheel (iOS) or slider (iOS takes 0..1)."""
        if self.state.dialog or self.state.backgrounded or not node.enabled:
            return False
        if node.kind == "picker" and node.action and text in node.options:
            self.act(node.action, {**{k: str(v) for k, v in node.params.items()}, "value": text})
            return True
        if node.kind == "seekbar" and node.action:
            try:
                v = float(text)
            except ValueError:
                return False
            self.act(node.action, {**{k: str(v) for k, v in node.params.items()}, "value": str(v * 100 if v <= 1 else v)})
            return True
        return False

    # ── gestures (for drivers and the phone frame) ─────────────────────────
    def _chain(self, node, parents: dict) -> list[str]:
        out = []
        while node is not None:
            gid = node.params.get("gid") or node.id
            if gid:
                out.append(gid)
            node = parents.get(id(node))
        return out

    def gesture(self, kind: str, node, parents: dict, **info) -> dict | None:
        """Applies a swipe/longpress/drag to a node (or the nearest ancestor that handles it)."""
        fn = getattr(self.app, "gesture", None)
        if fn is None or self.state.backgrounded:
            return None
        before = (self.state.top, self.state.dialog)
        if hasattr(self.state, "toast"):
            self.state.toast = None  # a toast lasts until the next action
        res = fn(self.state, kind, self._chain(node, parents), info)
        self._changed(before)
        return res

    def element_at(self, x: float, y: float):
        """(element, node, parents) of the innermost displayed element at a point, from the page-source bounds."""
        _, tree, nodes = self.source()
        best = None
        for el, n in nodes.items():
            b = bounds_of(el)
            if b and b[0] <= x <= b[2] and b[1] <= y <= b[3] and (el.get("displayed") or el.get("visible")) != "false":
                best = (el, n)  # document order: later matches are deeper
        if best is None:
            return None
        parents = {}
        for el, n in nodes.items():
            p = el.getparent()
            if p is not None and p in nodes:
                parents[id(n)] = nodes[p]
        return best[0], best[1], parents

    def scroll_until(self, strategy: str, value: str, direction: str = "down", limit: int = 20):
        """Scrolls the first scrollable list until a locator matches (UiScrollable.scrollIntoView, mobile: scroll)."""
        for _ in range(limit):
            found, parents = self.locate(strategy, value)
            if found:
                return found, parents
            lists = [(el, n) for el, n in self.locate("xpath", "//*[@scrollable='true']" if self.state.platform == "android"
                                                           else "//XCUIElementTypeTable")[0]]
            if not lists:
                return [], parents
            res = self.gesture("swipe", lists[0][1], parents, dir="up" if direction == "down" else "down")
            if not res or not res.get("more"):
                found, parents = self.locate(strategy, value)
                return found, parents
        return self.locate(strategy, value)

    def alert(self):
        """The open dialog node, if any."""
        return self.roots()[3] if not self.state.backgrounded else None

    def answer_alert(self, accept: bool) -> bool:
        dlg = self.alert()
        if dlg is None:
            return False
        buttons = [n for n in _walk(dlg) if n.kind == "button"]
        want = "accept" if accept else "dismiss"
        pick = next((b for b in buttons if b.params.get("alert") == want), None)
        if pick is None:  # QuickBite's permission prompts: grant to accept, deny to dismiss
            pick = next((b for b in buttons if b.params.get("answer") == ("granted" if accept else "denied")), None)
        if pick is None and buttons:
            pick = buttons[0] if accept else buttons[-1]
        if pick is None:
            return False
        self.tap(pick, {})
        return True

    def clear(self, node):
        if node.kind == "input":
            self.typed[node.id] = ""

    def locate(self, strategy: str, value: str):
        """[(element, node)] for a locator on the current screen, plus the parent map for taps."""
        _, tree, nodes = self.source()
        parents = {}
        for el, n in nodes.items():
            parent = el.getparent()
            if parent is not None and parent in nodes:
                parents[id(n)] = nodes[parent]
        return [(el, nodes[el]) for el in find(tree, self.state.platform, strategy, value) if el in nodes], parents


def bounds_of(el):
    """[x1, y1, x2, y2] for an Android or iOS page-source element."""
    if el.get("bounds"):
        nums = [int(n) for n in re.findall(r"\d+", el.get("bounds"))]
        return nums if len(nums) == 4 else None
    if el.get("width") is not None:
        x, y, w, h = (int(el.get(k) or 0) for k in ("x", "y", "width", "height"))
        return [x, y, x + w, y + h]
    return None


def _walk(node):
    yield node
    for c in node.children:
        yield from _walk(c)
