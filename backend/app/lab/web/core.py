"""Shared pieces of the Web Testing Lab's sample apps: workspaces, responses and page layout.

The apps are server-rendered HTML served by the API, embedded in an iframe on the lab page. Planted bugs live
here on the server, never in browser code, and each app records when one of its bugs actually shows itself
(`ws.trip(...)`), which is what a learner's bug report is matched against.
"""
import html
import secrets
import threading
import time
from collections import OrderedDict
from dataclasses import dataclass, field

MAX_WORKSPACES = 2000
IDLE_SECONDS = 6 * 3600


@dataclass
class WebWorkspace:
    token: str
    apps: dict = field(default_factory=dict)  # app name -> that app's state object
    triggered: set = field(default_factory=set)  # "app:bug" keys that have shown themselves
    used: float = field(default_factory=time.monotonic)
    lock: threading.Lock = field(default_factory=threading.Lock)

    def trip(self, app: str, bug: str) -> None:
        self.triggered.add(f"{app}:{bug}")

    def reset(self, app: str) -> None:
        self.apps.pop(app, None)
        self.triggered = {t for t in self.triggered if not t.startswith(f"{app}:")}


_by_key: "OrderedDict[str, WebWorkspace]" = OrderedDict()
_by_token: dict[str, WebWorkspace] = {}
_guard = threading.Lock()


def for_key(key: str) -> WebWorkspace:
    """The workspace of a user ("u:<id>") or anonymous browser ("a:<uuid>")."""
    now = time.monotonic()
    with _guard:
        ws = _by_key.get(key)
        if ws is None or now - ws.used > IDLE_SECONDS:
            if ws is not None:
                _by_token.pop(ws.token, None)
            ws = WebWorkspace(token=secrets.token_urlsafe(18))
            _by_key[key] = ws
            _by_token[ws.token] = ws
        _by_key.move_to_end(key)
        ws.used = now
        while len(_by_key) > MAX_WORKSPACES:
            _, old = _by_key.popitem(last=False)
            _by_token.pop(old.token, None)
        return ws


def for_token(token: str) -> WebWorkspace | None:
    with _guard:
        ws = _by_token.get(token)
        if ws is not None:
            ws.used = time.monotonic()
        return ws


@dataclass
class Page:
    status: int = 200
    body: str = ""
    location: str | None = None  # app-relative redirect, e.g. "/cart"


def redirect(path: str) -> Page:
    return Page(status=303, location=path)


e = html.escape


def money(value) -> str:
    return f"{value:,.2f}"


def layout(*, app: str, brand: str, color: str, title: str, path: str, base: str, body: str, nav: list[tuple[str, str]],
           flash: str | None = None, flash_kind: str = "info", right: str = "") -> str:
    """One page of a sample app. `base` is the app's root URL (it carries the workspace token)."""
    links = "".join(f'<a href="{base}{href}">{e(label)}</a>' for href, label in nav)
    note = f'<div class="flash {flash_kind}" role="status">{e(flash)}</div>' if flash else ""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · {e(brand)}</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1f2933;background:#f6f7f9}}
header{{background:{color};color:#fff;padding:12px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}}
header .brand{{font-weight:700;font-size:17px;margin-right:auto;color:#fff;text-decoration:none}}
header a{{color:#fff;opacity:.9;text-decoration:none}}header a:hover{{opacity:1;text-decoration:underline}}
main{{max-width:860px;margin:24px auto;padding:0 18px}}h1{{font-size:22px;margin:0 0 14px}}
.card{{background:#fff;border:1px solid #e3e7ec;border-radius:10px;padding:18px;margin-bottom:16px}}
label{{display:block;font-weight:600;font-size:13px;margin:12px 0 4px}}
input,select{{font:inherit;padding:8px 10px;border:1px solid #c9d1da;border-radius:6px;width:100%;max-width:380px;background:#fff}}
input[type=checkbox]{{width:auto}}button,.btn{{font:inherit;background:{color};color:#fff;border:0;border-radius:6px;padding:8px 14px;cursor:pointer;text-decoration:none;display:inline-block}}
button.secondary{{background:#e8ecf0;color:#1f2933}}.error{{color:#b42318;font-size:13px;margin-top:4px}}
.flash{{padding:10px 14px;border-radius:8px;margin-bottom:16px}}.flash.info{{background:#e8f4fd;color:#0b4f71}}.flash.error{{background:#fdecea;color:#8a1c12}}.flash.success{{background:#e7f6ec;color:#14532d}}
table{{width:100%;border-collapse:collapse}}th,td{{text-align:left;padding:8px;border-bottom:1px solid #edf0f3}}td.num,th.num{{text-align:right}}
.muted{{color:#66727f;font-size:13px}}.row{{display:flex;gap:10px;align-items:center;flex-wrap:wrap}}.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}}
.tag{{display:inline-block;font-size:12px;padding:1px 8px;border-radius:99px;background:#eef1f4}}
</style></head>
<body data-path="{e(path)}">
<header><a class="brand" href="{base}/">{e(brand)}</a>{links}{right}</header>
<main>{note}{body}</main>
<script>try{{parent.postMessage({{type:"qa-lab-nav",app:{app!r},path:document.body.dataset.path,title:document.title}},"*")}}catch(e){{}}</script>
</body></html>"""
