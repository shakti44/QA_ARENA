"""A simulated phone running QuickBite. The web view and Appium-style scripts both drive this one class,
so a tap through the phone frame and driver.find_element(...).click() do the same thing."""
from urllib.parse import parse_qsl, urlsplit

try:
    from . import quickbite as app
    from .locators import find
    from .ui import page_source
except ImportError:  # inside the sandbox the files sit side by side
    import mobile_app as app
    from mobile_locators import find
    from mobile_ui import page_source


class _NoTracking:
    def trip(self, app_name, bug):
        pass


class Device:
    def __init__(self, ws=None, platform: str = "android"):
        self.ws = ws or _NoTracking()
        self.state = app.State(platform=platform)
        self.typed: dict[str, str] = {}  # input id -> text typed on the current screen

    # ── what's on screen ────────────────────────────────────────────────────
    def roots(self):
        s = self.state
        if s.backgrounded:
            return None, "Home screen", None, None
        root, title = app.screen(self.ws, s)
        if self.typed:
            for n in _walk(root):
                if n.kind == "input" and n.id in self.typed:
                    n.value = self.typed[n.id]
        return root, title, app.tabbar(s), app.dialog(s)

    def source(self):
        root, _, tabs, dlg = self.roots()
        return page_source([root, tabs, dlg], self.state.platform, self.state.orientation)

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
        app.act(self.ws, self.state, name, form)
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
            app.go(self.state, bits[1], params)
        elif len(bits) == 2 and bits[0] == "tab":
            app.tab(self.state, bits[1])
        self._changed(before)

    def device(self, action: str) -> str | None:
        before = (self.state.top, self.state.dialog)
        err = app.device(self.ws, self.state, action)
        self._changed(before)
        return err

    # ── element actions (for drivers) ───────────────────────────────────────
    def tap(self, node, parents: dict):
        s = self.state
        if s.backgrounded or not node.visible or not node.enabled:
            return
        if s.dialog and not node.system:
            return  # the system dialog covers the app
        if node.kind == "item" and not node.href:
            return
        if node.href:
            self.open(node.href)
        elif node.kind in ("button", "switch") and node.action:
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


def _walk(node):
    yield node
    for c in node.children:
        yield from _walk(c)
