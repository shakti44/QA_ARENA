"""TouchKit: a practice app for the mobile element playground. One screen per thing mobile tests have to handle
(scrolling, swipes, long press, pull to refresh, alerts, toasts, switches, pickers, sliders, the keyboard, drag
and drop). It has no planted bugs: it exists so learners can practise gestures and Appium commands.

Same interface as quickbite.py, plus `gesture()`, so the phone frame and Appium-style scripts both drive it
through device.Device."""
from dataclasses import dataclass, field

try:
    from .ui import N
except ImportError:  # inside the sandbox the files sit side by side
    from mobile_ui import N

APP = "touchkit"
LABEL = "TouchKit"
PACKAGE = "com.qaarena.touchkit"
BUNDLE = "com.qaarena.touchkit"

# (screen key, menu title, one-line summary)
SCREENS = [
    ("scroll", "Scrolling", "A long list where most rows start off screen"),
    ("swipe", "Swipe carousel", "Onboarding cards you swipe through"),
    ("long_press", "Long press", "Messages with a long-press menu"),
    ("refresh", "Pull to refresh", "A feed that refreshes when pulled down"),
    ("alerts", "Alerts", "An app alert and a system permission prompt"),
    ("toasts", "Toasts", "Short messages that vanish on the next action"),
    ("switches", "Switches and checkboxes", "Toggles that depend on each other"),
    ("pickers", "Pickers", "Spinners on Android, picker wheels on iOS"),
    ("slider", "Slider", "A volume slider"),
    ("keyboard", "Keyboard", "A field whose Save button hides behind the keyboard"),
    ("drag", "Drag and drop", "Move task cards between columns"),
]
TITLES = {k: t for k, t, _ in SCREENS}

COUNTRIES = ["Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "Denmark", "Egypt", "Finland",
             "France", "Germany", "Greece", "India", "Ireland", "Italy", "Japan", "Kenya", "Mexico", "Netherlands",
             "New Zealand", "Norway", "Poland", "Portugal", "Singapore", "Spain", "Sweden", "Switzerland", "Thailand", "Vietnam"]
WINDOW = 8  # rows of the long list on screen at once
STEP = 5  # rows one scroll gesture moves
CARDS = [("Welcome to TouchKit", "Practise the gestures your mobile tests need."),
         ("Swipe to explore", "Each screen covers one kind of interaction."),
         ("Inspect everything", "Use the inspector to find stable locators."),
         ("Automate it", "Every screen has an Appium test you can run.")]
PICKER_CHOICES = {"country": ["India", "United Kingdom", "United States", "Germany", "Japan"],
                  "slot": ["Morning", "Afternoon", "Evening"]}
TASKS = ["Write test plan", "Review bug reports", "Automate login"]


@dataclass
class State:
    platform: str = "android"
    orientation: str = "portrait"
    online: bool = True
    backgrounded: bool = False
    stack: list = field(default_factory=lambda: [("home", {})])
    dialog: str | None = None  # "delete_account" | "camera"
    keyboard: bool = False
    toast: str | None = None
    offset: int = 0  # first visible row of the long list
    picked: str | None = None
    card: int = 0
    onboarded: bool = False
    messages: list = field(default_factory=lambda: [("m1", "Ana", "The build is green again"),
                                                    ("m2", "Ben", "Can you retest the checkout?"),
                                                    ("m3", "Chen", "Release notes are ready")])
    menu_for: str | None = None
    refreshes: int = 0
    account: str = "Account active"
    camera: str = "Camera: not asked yet"
    favourites: int = 0
    wifi: bool = False
    bluetooth: bool = False
    remember: bool = True
    open_picker: str | None = None
    choices: dict = field(default_factory=dict)
    volume: int = 50
    note: str = ""
    columns: dict = field(default_factory=lambda: {"todo": list(TASKS), "done": []})

    @property
    def top(self):
        return self.stack[-1]


# ── screens ──────────────────────────────────────────────────────────────────

def _back() -> N:
    return N("button", id="nav_back_button", text="‹ TouchKit", desc="Navigate up", action="back", params={"style": "ghost"})


def _toast(state: State) -> list[N]:
    return [N("toast", id="toast_message", text=state.toast)] if state.toast else []


def _screen(sid: str, title: str, state: State, *children: N) -> N:
    return N("screen", id=f"{sid}_screen", children=[_back(), N("header", id="title", text=title), *children, *_toast(state)])


def screen(ws, state: State) -> tuple[N, str]:
    name, _ = state.top
    if name == "home":
        rows = [N("item", id="menu_item", desc=t, href=f"/go/{k}", children=[N("text", id="menu_title", text=t)])
                for k, t, _ in SCREENS]  # one line each, so all of them fit on screen
        return N("screen", id="home_screen", children=[
            N("header", id="title", text="TouchKit"),
            N("text", id="intro_text", text="Pick a screen to practise on."),
            N("list", id="menu_list", children=rows)]), "TouchKit"

    title = TITLES[name]
    if name == "scroll":
        shown = COUNTRIES[state.offset:state.offset + WINDOW]
        rows = [N("button", id="country_row", text=c, desc=c, action="pick_country", params={"country": c}) for c in shown]
        return _screen("scroll", title, state,
                       N("text", id="picked_country", text=f"Picked: {state.picked or 'nothing yet'}"),
                       N("list", id="country_list", gesture="swipe", params={"gid": "country_list"}, children=rows),
                       N("text", id="scroll_position", text=f"Showing {state.offset + 1}–{state.offset + len(shown)} of {len(COUNTRIES)}")), title

    if name == "swipe":
        if state.onboarded:
            return _screen("swipe", title, state, N("text", id="onboarding_done", text="Onboarding complete"),
                           N("button", id="restart_button", text="Start again", action="restart_onboarding")), title
        head, body = CARDS[state.card]
        last = state.card == len(CARDS) - 1
        return _screen("swipe", title, state,
                       N("item", id="onboarding_card", desc=f"Card {state.card + 1} of {len(CARDS)}", gesture="swipe",
                         params={"gid": "onboarding_card"}, children=[
                             N("header", id="card_title", text=head), N("text", id="card_body", text=body)]),
                       N("text", id="page_indicator", text=f"{state.card + 1} / {len(CARDS)}"),
                       *([N("button", id="get_started_button", text="Get started", action="finish_onboarding")] if last else
                         [N("text", id="swipe_hint", text="Swipe left for the next card")])), title

    if name == "long_press":
        rows = []
        for mid, who, text in state.messages:
            rows.append(N("item", id="message_row", desc=f"Message from {who}", gesture="longpress", params={"gid": mid}, children=[
                N("text", id="message_sender", text=who), N("text", id="message_text", text=text)]))
            if state.menu_for == mid:
                rows.append(N("list", id="context_menu", children=[
                    N("button", id="menu_copy", text="Copy", action="message_menu", params={"id": mid, "choice": "copy"}),
                    N("button", id="menu_delete", text="Delete", action="message_menu", params={"id": mid, "choice": "delete"})]))
        n = len(state.messages)
        return _screen("long_press", title, state,
                       N("text", id="message_count", text=f"{n} message{'' if n == 1 else 's'}"),
                       N("list", id="message_list", children=rows or [N("text", id="empty_text", text="No messages")])), title

    if name == "refresh":
        posts = [N("item", id="post_row", children=[N("text", id="post_text", text=f"New post {i}")])
                 for i in range(state.refreshes, 0, -1)]
        posts.append(N("item", id="post_row", children=[N("text", id="post_text", text="Welcome post")]))
        status = "Never refreshed" if not state.refreshes else f"Refreshed {state.refreshes} time{'' if state.refreshes == 1 else 's'}"
        return _screen("refresh", title, state, N("text", id="refresh_status", text=status),
                       N("list", id="feed_list", desc="Feed", gesture="swipe", params={"gid": "feed_list"}, children=posts)), title

    if name == "alerts":
        return _screen("alerts", title, state,
                       N("text", id="account_status", text=state.account),
                       N("button", id="delete_account_button", text="Delete account", action="ask_delete"),
                       N("text", id="camera_status", text=state.camera),
                       N("button", id="camera_button", text="Scan a barcode", action="ask_camera")), title

    if name == "toasts":
        return _screen("toasts", title, state,
                       N("text", id="favourite_count", text=f"Favourites: {state.favourites}"),
                       N("button", id="favourite_button", text="Add to favourites", action="favourite"),
                       N("button", id="share_button", text="Share", action="share")), title

    if name == "switches":
        summary = f"Wi-Fi {'on' if state.wifi else 'off'} · Bluetooth {'on' if state.bluetooth else 'off'} · Remember me {'on' if state.remember else 'off'}"
        return _screen("switches", title, state,
                       N("switch", id="wifi_switch", text="Wi-Fi", desc="Wi-Fi", checked=state.wifi, action="toggle", params={"what": "wifi"}),
                       N("switch", id="bluetooth_switch", text="Bluetooth (needs Wi-Fi)", desc="Bluetooth", checked=state.bluetooth,
                         enabled=state.wifi, action="toggle", params={"what": "bluetooth"}),
                       N("checkbox", id="remember_checkbox", text="Remember me", desc="Remember me", checked=state.remember,
                         action="toggle", params={"what": "remember"}),
                       N("text", id="settings_summary", text=summary)), title

    if name == "pickers":
        kids = []
        for key, label in (("country", "Country"), ("slot", "Delivery slot")):
            kids.append(N("picker", id=f"{key}_picker", desc=label, text=f"Choose {label.lower()}", value=state.choices.get(key),
                          options=PICKER_CHOICES[key], action="pick", params={"picker": key}))
            if state.open_picker == key and state.platform == "android":
                kids.append(N("list", id="picker_options", children=[
                    N("button", id="picker_option", text=o, action="pick", params={"picker": key, "value": o})
                    for o in PICKER_CHOICES[key]]))
        summary = f"Country: {state.choices.get('country', 'none')} · Slot: {state.choices.get('slot', 'none')}"
        return _screen("pickers", title, state, *kids, N("text", id="choice_summary", text=summary)), title

    if name == "slider":
        return _screen("slider", title, state,
                       N("seekbar", id="volume_slider", desc="Volume", value=str(state.volume), action="set_volume",
                         gesture="drag", params={"gid": "volume_slider"}),
                       N("text", id="volume_value", text=f"Volume: {state.volume}")), title

    if name == "keyboard":
        return _screen("keyboard", title, state,
                       N("form", id="note_form", action="save_note", children=[
                           N("input", id="note_input", name="note", text="Note", desc="Note", placeholder="Type a note"),
                           N("spacer"), N("spacer"),
                           N("button", id="save_note_button", text="Save note", covered=state.keyboard, under_keyboard=True)]),
                       N("text", id="saved_note", text=f"Saved: {state.note}" if state.note else "Nothing saved yet")), title

    if name == "drag":
        def column(key, label):
            cards = [N("item", id="task_card", desc=t, gesture="drag", params={"gid": t}, children=[N("text", id="task_title", text=t)])
                     for t in state.columns[key]]
            return N("list", id=f"{key}_column", desc=label, drop=key, children=[N("text", id=f"{key}_label", text=label), *cards])
        return _screen("drag", title, state, column("todo", "To do"), column("done", "Done"),
                       N("text", id="board_status", text=f"Done: {', '.join(state.columns['done']) or 'nothing'}")), title

    raise KeyError(name)


def tabbar(state: State) -> N | None:
    return None


def dialog(state: State) -> N | None:
    if state.dialog == "delete_account":
        ios = state.platform == "ios"
        return N("dialog", id="alert_dialog", modal=True, children=[
            N("header", id="alert_title", text="Delete account?", modal=True),
            N("text", id="alert_message", text="This removes all your data and can’t be undone.", modal=True),
            *([N("button", id="button_cancel", text="Cancel", action="answer_delete", params={"answer": "cancel", "alert": "dismiss"}, modal=True),
               N("button", id="button_delete", text="Delete", action="answer_delete", params={"answer": "delete", "alert": "accept"}, modal=True)]
              if ios else
              [N("button", id="button_delete", text="DELETE", action="answer_delete", params={"answer": "delete", "alert": "accept"}, modal=True),
               N("button", id="button_cancel", text="CANCEL", action="answer_delete", params={"answer": "cancel", "alert": "dismiss"}, modal=True)])])
    if state.dialog == "camera":
        ios = state.platform == "ios"
        title = "“TouchKit” Would Like to Access the Camera" if ios else "Allow TouchKit to take pictures and record video?"
        allow = N("button", id=None if ios else "permission_allow_button", text="Allow" if ios else "While using the app",
                  action="answer_camera", params={"answer": "allowed", "alert": "accept"}, system=True)
        deny = N("button", id=None if ios else "permission_deny_button", text="Don’t Allow" if ios else "Don’t allow",
                 action="answer_camera", params={"answer": "denied", "alert": "dismiss"}, system=True)
        return N("dialog", id=None if ios else "grant_dialog", system=True, children=[
            N("header", id=None if ios else "permission_message", text=title, system=True), *([deny, allow] if ios else [allow, deny])])
    return None


# ── app actions ──────────────────────────────────────────────────────────────

def act(ws, state: State, name: str, form: dict) -> None:
    state.toast = None
    if name == "gesture":
        gesture(state, form.get("kind", ""), [form.get("target", "")], form)
        return
    if state.dialog:
        if name == "answer_delete":
            state.account = "Account deleted" if form.get("answer") == "delete" else "Account kept"
            state.dialog = None
        elif name == "answer_camera":
            state.camera = "Camera: allowed" if form.get("answer") == "allowed" else "Camera: denied"
            state.dialog = None
        return
    if name == "back":
        back(ws, state)
    elif name == "hide_keyboard":
        state.keyboard = False
    elif name == "pick_country" and form.get("country") in COUNTRIES:
        state.picked = form["country"]
    elif name == "finish_onboarding" and state.card == len(CARDS) - 1:
        state.onboarded = True
    elif name == "restart_onboarding":
        state.onboarded, state.card = False, 0
    elif name == "message_menu":
        mid = form.get("id")
        if form.get("choice") == "delete":
            state.messages = [m for m in state.messages if m[0] != mid]
            state.toast = "Message deleted"
        elif form.get("choice") == "copy":
            state.toast = "Copied to clipboard"
        state.menu_for = None
    elif name == "ask_delete":
        state.dialog = "delete_account"
    elif name == "ask_camera":
        if state.camera == "Camera: allowed":
            state.toast = "Scanning…"
        else:
            state.dialog = "camera"
    elif name == "favourite":
        state.favourites += 1
        state.toast = "Added to favourites"
    elif name == "share":
        state.toast = "Link copied"
    elif name == "toggle":
        what = form.get("what")
        if what == "wifi":
            state.wifi = not state.wifi
            if not state.wifi:
                state.bluetooth = False
        elif what == "bluetooth" and state.wifi:
            state.bluetooth = not state.bluetooth
        elif what == "remember":
            state.remember = not state.remember
    elif name == "pick":
        key, value = form.get("picker"), form.get("value")
        if key in PICKER_CHOICES:
            if value in PICKER_CHOICES[key]:
                state.choices[key] = value
                state.open_picker = None
            elif not value and state.platform == "android":
                state.open_picker = None if state.open_picker == key else key  # tapping the spinner opens its list
    elif name == "set_volume":
        try:
            state.volume = max(0, min(100, round(float(form.get("value", "")))))
        except ValueError:
            pass
    elif name == "save_note":
        state.note = form.get("note", "").strip()[:200]
        state.keyboard = False


def gesture(state: State, kind: str, targets: list, info: dict) -> dict | None:
    """Applies a gesture to the first target (innermost element first) that handles it.
    Swipe directions are the way the finger moves. Returns {"more": bool} when handled, else None."""
    if state.dialog or state.backgrounded:
        return None
    name = state.top[0]
    direction = info.get("dir")
    for t in targets:
        if name == "scroll" and t == "country_list" and kind == "swipe" and direction in ("up", "down"):
            last = len(COUNTRIES) - WINDOW
            state.offset = min(last, state.offset + STEP) if direction == "up" else max(0, state.offset - STEP)
            return {"more": state.offset < last if direction == "up" else state.offset > 0}
        if name == "swipe" and t == "onboarding_card" and kind == "swipe" and direction in ("left", "right") and not state.onboarded:
            state.card = min(len(CARDS) - 1, state.card + 1) if direction == "left" else max(0, state.card - 1)
            return {"more": state.card < len(CARDS) - 1 if direction == "left" else state.card > 0}
        if name == "long_press" and kind == "longpress" and any(m[0] == t for m in state.messages):
            state.menu_for = t
            return {"more": False}
        if name == "refresh" and t == "feed_list" and kind == "swipe" and direction == "down":
            state.refreshes += 1
            state.toast = "Feed updated"
            return {"more": False}
        if name == "slider" and t == "volume_slider" and kind == "drag" and "fraction" in info:
            state.volume = max(0, min(100, round(float(info["fraction"]) * 100)))
            return {"more": False}
        if name == "drag" and kind == "drag" and info.get("to") in ("todo", "done"):
            for col in state.columns.values():
                if t in col:
                    col.remove(t)
                    state.columns[info["to"]].append(t)
                    return {"more": False}
    return None


def go(state: State, screen_name: str, params: dict) -> None:
    if not state.dialog and screen_name in TITLES:
        state.stack = [("home", {}), (screen_name, {})]  # a deep link: each playground page opens its own screen
        state.toast, state.keyboard, state.menu_for, state.open_picker = None, False, None, None


def tab(state: State, name: str) -> None:
    return None


def back(ws, state: State) -> None:
    if state.dialog:
        return
    if state.keyboard:
        state.keyboard = False  # like Android: Back first closes the keyboard
        return
    if len(state.stack) > 1:
        state.stack.pop()
    else:
        state.backgrounded = True
    state.toast, state.menu_for, state.open_picker = None, None, None


def device(ws, state: State, action: str) -> str | None:
    if action == "back":
        if state.platform != "android":
            return "iPhones have no Back button. Use the app's own navigation."
        back(ws, state)
    elif action == "rotate":
        state.orientation = "landscape" if state.orientation == "portrait" else "portrait"
    elif action == "network":
        state.online = not state.online
    elif action == "background":
        state.backgrounded = True
    elif action == "resume":
        state.backgrounded = False
    elif action == "permissions":
        state.camera = "Camera: not asked yet"
    elif action in ("android", "ios"):
        state.platform = action
        state.open_picker = None
    else:
        return "Unknown device action."
    return None
