"""Screens as element trees. One tree renders to the phone's HTML *and* to Appium-style page source
(UiAutomator2 XML on Android, XCUITest XML on iOS), so what the inspector shows is what the learner sees."""
import html
from dataclasses import dataclass, field

from lxml import etree

PACKAGE = "com.quickbite.app"
BUNDLE = "com.quickbite.ios"
SIZE = {"portrait": (1080, 2340), "landscape": (2340, 1080)}
ROW = 150  # height of one element in device pixels when laying out bounds


@dataclass
class N:
    kind: str  # screen header text button input switch list item image tabbar tab dialog banner form spacer
    id: str | None = None  # Android resource-id suffix / iOS accessibility identifier
    text: str | None = None
    desc: str | None = None  # Android content-desc / iOS label when different from text
    value: str | None = None
    href: str | None = None  # GET navigation target (app-relative)
    action: str | None = None  # POST action name (buttons and forms)
    params: dict = field(default_factory=dict)
    name: str | None = None  # form field name
    secure: bool = False
    enabled: bool = True
    checked: bool | None = None
    visible: bool = True
    placeholder: str | None = None
    keyboard: str | None = None  # input type hint
    system: bool = False  # belongs to the OS (permission dialogs), not the app
    modal: bool = False  # part of an app dialog: still tappable while that dialog is open
    covered: bool = False  # on screen but hidden behind the keyboard: not displayed, can't be tapped
    under_keyboard: bool = False  # the phone frame hides it while its on-screen keyboard is open
    gesture: str | None = None  # gestures the phone frame listens for: "swipe", "longpress", "drag" (space-separated)
    drop: str | None = None  # drop-zone name for drag and drop
    options: list = field(default_factory=list)  # picker choices
    children: list["N"] = field(default_factory=list)


ANDROID_CLASS = {
    "screen": "android.widget.FrameLayout", "header": "android.widget.TextView", "text": "android.widget.TextView",
    "button": "android.widget.Button", "input": "android.widget.EditText", "switch": "android.widget.Switch",
    "list": "androidx.recyclerview.widget.RecyclerView", "item": "android.view.ViewGroup", "image": "android.widget.ImageView",
    "tabbar": "android.widget.LinearLayout", "tab": "android.widget.Button", "dialog": "android.widget.LinearLayout",
    "banner": "android.widget.TextView", "form": "android.widget.LinearLayout", "spacer": "android.view.View",
    "toast": "android.widget.Toast", "picker": "android.widget.Spinner", "seekbar": "android.widget.SeekBar",
    "checkbox": "android.widget.CheckBox",
}
IOS_TYPE = {
    "screen": "XCUIElementTypeOther", "header": "XCUIElementTypeStaticText", "text": "XCUIElementTypeStaticText",
    "button": "XCUIElementTypeButton", "input": "XCUIElementTypeTextField", "switch": "XCUIElementTypeSwitch",
    "list": "XCUIElementTypeTable", "item": "XCUIElementTypeCell", "image": "XCUIElementTypeImage",
    "tabbar": "XCUIElementTypeTabBar", "tab": "XCUIElementTypeButton", "dialog": "XCUIElementTypeAlert",
    "banner": "XCUIElementTypeStaticText", "form": "XCUIElementTypeOther", "spacer": "XCUIElementTypeOther",
    "toast": "XCUIElementTypeStaticText", "picker": "XCUIElementTypePickerWheel", "seekbar": "XCUIElementTypeSlider",
    "checkbox": "XCUIElementTypeButton",
}


# ── page source ──────────────────────────────────────────────────────────────

def page_source(roots: list[N], platform: str, orientation: str, package: str = PACKAGE, label: str = "QuickBite"):
    """Appium-style page source for the visible roots (screen, tab bar, system dialog).
    Returns (xml_text, element_tree, {element: node}) so locators found in the XML map back to UI nodes."""
    width, height = SIZE[orientation]
    y = [0]
    nodes: dict = {}


    def build(node: N, parent, index: int):
        if not node.visible:
            return None
        system = node.system
        if platform == "android":
            cls = ANDROID_CLASS[node.kind]
            el = etree.SubElement(parent, cls)
            pkg = "com.android.permissioncontroller" if system else package
            shown = node.value if node.kind == "input" and node.value else ("" if node.kind == "input" else (node.text or ""))
            if node.secure and shown:
                shown = "•" * len(shown)
            attrs = {"index": str(index), "package": pkg, "class": cls, "text": shown,
                     "resource-id": f"{pkg}:id/{node.id}" if node.id else "", "content-desc": node.desc or "",
                     "checkable": str(node.checked is not None).lower(), "checked": str(bool(node.checked)).lower(),
                     "clickable": str(bool(node.href or node.action or node.kind in ("input", "switch", "tab", "button", "picker", "checkbox"))).lower(),
                     "enabled": str(node.enabled).lower(), "focusable": str(node.kind == "input").lower(),
                     "password": str(node.secure).lower(), "scrollable": str(node.kind == "list").lower(),
                     "long-clickable": str("longpress" in (node.gesture or "")).lower()}
            if node.kind == "seekbar":
                attrs["text"] = f"{float(node.value or 0):.1f}"
            elif node.kind == "picker":
                attrs["text"] = node.value or node.text or ""
        else:
            kind = "XCUIElementTypeSecureTextField" if node.secure else IOS_TYPE[node.kind]
            el = etree.SubElement(parent, kind)
            label = node.desc or node.text or ""
            if node.kind == "input":
                value = ("•" * len(node.value) if node.secure else node.value) if node.value else (node.placeholder or "")
            elif node.checked is not None:
                value = "1" if node.checked else "0"
            elif node.kind == "seekbar":
                value = f"{int(node.value or 0)}%"
            elif node.kind == "picker":
                value = node.value or ""
            else:
                value = ""
            attrs = {"type": kind, "name": node.id or label, "label": label, "value": value,
                     "enabled": str(node.enabled).lower(), "accessible": str(node.kind not in ("screen", "list", "form", "tabbar")).lower(),
                     "index": str(index)}
        for k, v in attrs.items():
            el.set(k, v)
        nodes[el] = node
        top = y[0]
        i = 0
        for child in node.children:
            if build(child, el, i) is not None:
                i += 1
        if i == 0:
            y[0] += ROW
        x1, y1, x2, y2 = 0, top, width, max(top + ROW, y[0])
        on_screen = y1 < height and not node.covered
        if platform == "android":
            el.set("bounds", f"[{x1},{y1}][{x2},{y2}]")
            el.set("displayed", str(on_screen).lower())
        else:
            el.set("x", str(x1)); el.set("y", str(y1)); el.set("width", str(x2 - x1)); el.set("height", str(y2 - y1))
            el.set("visible", str(on_screen).lower())
        return el

    if platform == "android":
        top = etree.Element("hierarchy", index="0", rotation="0" if orientation == "portrait" else "1", width=str(width), height=str(height))
        parent = top
    else:
        top = etree.Element("AppiumAUT")
        app = etree.SubElement(top, "XCUIElementTypeApplication", type="XCUIElementTypeApplication", name=label, label=label,
                               enabled="true", visible="true", x="0", y="0", width=str(width), height=str(height))
        parent = etree.SubElement(app, "XCUIElementTypeWindow", type="XCUIElementTypeWindow", enabled="true", visible="true")
    for i, root in enumerate(r for r in roots if r is not None):
        build(root, parent, i)
    xml = etree.tostring(top, pretty_print=True, xml_declaration=True, encoding="UTF-8").decode()
    return xml, top, nodes


# ── HTML ─────────────────────────────────────────────────────────────────────

e = html.escape


def _attrs(node: N) -> str:
    out = []
    if node.id:
        out.append(f'data-id="{e(node.id)}"')
    if node.desc:
        out.append(f'aria-label="{e(node.desc)}"')
    if node.gesture:
        out.append(f'data-g="{e(node.gesture)}" data-gid="{e(node.params.get("gid", node.id or ""))}"')
    if node.drop:
        out.append(f'data-drop="{e(node.drop)}"')
    if node.under_keyboard:
        out.append('data-covers-kb')
    if node.covered:
        out.append('data-covered="true"')
    return " ".join(out)


def _hidden(params: dict) -> str:
    return "".join(f'<input type="hidden" name="{e(k)}" value="{e(str(v))}">' for k, v in params.items())


def render_node(node: N, base: str, in_form: bool = False) -> str:
    a = _attrs(node)
    kids = lambda form=in_form: "".join(render_node(c, base, form) for c in node.children)  # noqa: E731
    if not node.visible:
        return ""
    k = node.kind
    if k == "screen":
        return f'<div class="content" {a}>{kids()}</div>'
    if k == "header":
        return f'<h1 {a}>{e(node.text or "")}</h1>'
    if k in ("text", "banner"):
        return f'<p class="{k}" {a}>{e(node.text or "")}</p>'
    if k == "image":
        return f'<div class="img" role="img" {a}>{e(node.text or "")}</div>'
    if k == "spacer":
        return '<div class="spacer"></div>'
    if k == "form":
        return f'<form method="post" action="{base}/act/{e(node.action or "")}" {a}>{_hidden(node.params)}{kids(True)}</form>'
    if k == "input":
        kind = "password" if node.secure else (node.keyboard or "text")
        ph = f' placeholder="{e(node.placeholder)}"' if node.placeholder else ""
        return (f'<label class="field"><span>{e(node.text or "")}</span><input name="{e(node.name or node.id or "")}" type="{kind}" '
                f'value="{e(node.value or "")}"{ph} {a}></label>')
    if k == "switch":
        return (f'<form method="post" action="{base}/act/{e(node.action or "")}" class="switchrow" {a}>{_hidden(node.params)}'
                f'<span>{e(node.text or "")}</span><button class="switch{" on" if node.checked else ""}" type="submit" '
                f'aria-pressed="{str(bool(node.checked)).lower()}">{"On" if node.checked else "Off"}</button></form>')
    if k in ("button", "tab"):
        cls = "tab" if k == "tab" else ("btn" + (" ghost" if node.params.get("style") == "ghost" else ""))
        dis = " disabled" if not node.enabled else ""
        if in_form and node.action is None and node.href is None:
            return f'<button class="{cls}" type="submit"{dis} {a}>{e(node.text or "")}</button>'
        if node.href:
            cur = ' aria-current="page"' if k == "tab" and node.checked else ""
            return f'<a class="{cls}" href="{base}{node.href}"{cur} {a}>{e(node.text or "")}</a>'
        params = {k2: v for k2, v in node.params.items() if k2 != "style"}
        return (f'<form method="post" action="{base}/act/{e(node.action or "")}" class="inline">{_hidden(params)}'
                f'<button class="{cls}" type="submit"{dis} {a}>{e(node.text or "")}</button></form>')
    if k == "toast":
        return f'<div class="toast" role="status" {a}>{e(node.text or "")}</div>'
    if k == "checkbox":
        return (f'<form method="post" action="{base}/act/{e(node.action or "")}" class="switchrow" {a}>{_hidden(node.params)}'
                f'<span>{e(node.text or "")}</span><button class="check{" on" if node.checked else ""}" type="submit" '
                f'aria-pressed="{str(bool(node.checked)).lower()}">{"✓" if node.checked else ""}</button></form>')
    if k == "picker":
        opts = "".join(f'<option value="{e(o)}"{" selected" if o == node.value else ""}>{e(o)}</option>' for o in node.options)
        blank = "" if node.value else f'<option value="" selected disabled>{e(node.text or "Choose")}</option>'
        return (f'<form method="post" action="{base}/act/{e(node.action or "")}" class="field">{_hidden(node.params)}'
                f'<span>{e(node.desc or "")}</span><select name="value" data-autosubmit {a}>{blank}{opts}</select></form>')
    if k == "seekbar":
        return (f'<form method="post" action="{base}/act/{e(node.action or "")}" class="field">{_hidden(node.params)}'
                f'<span>{e(node.desc or "")}</span><input type="range" name="value" min="0" max="100" value="{e(str(node.value or 0))}" '
                f'data-autosubmit {a}></form>')
    if k == "list":
        return f'<div class="list" {a}>{kids()}</div>'
    if k == "item":
        inner = kids()
        return f'<a class="item" href="{base}{node.href}" {a}>{inner}</a>' if node.href else f'<div class="item" {a}>{inner}</div>'
    if k == "tabbar":
        return f'<nav class="tabbar" {a}>{kids()}</nav>'
    if k == "dialog":
        return f'<div class="scrim"><div class="dialog" role="dialog" {a}>{kids()}</div></div>'
    return kids()


# Gestures on the phone frame: long press, swipe and drag on elements marked data-g, and pickers/sliders
# that submit on change. Each gesture posts to /act/gesture, the same entry point Appium gestures use.
GESTURES = """<script>(()=>{const B=document.body.dataset.base;
function send(kind,gid,extra){const f=document.createElement('form');f.method='post';f.action=B+'/act/gesture';
const add=(k,v)=>{const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;f.appendChild(i)};
add('kind',kind);add('target',gid);for(const k in extra)add(k,extra[k]);document.body.appendChild(f);f.submit()}
let st=null,swallow=false;
document.addEventListener('click',e=>{if(swallow){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-g]');if(!el||e.target.closest('select,input'))return;
st={el,x:e.clientX,y:e.clientY,timer:null};if(el.dataset.g.includes('longpress'))st.timer=setTimeout(()=>{const s=st;st=null;swallow=true;send('longpress',s.el.dataset.gid,{})},600)});
document.addEventListener('pointerup',e=>{if(!st)return;const s=st;st=null;clearTimeout(s.timer);const dx=e.clientX-s.x,dy=e.clientY-s.y;
if(Math.abs(dx)<25&&Math.abs(dy)<25)return;swallow=true;const g=s.el.dataset.g;
if(g.includes('drag')){const d=document.elementFromPoint(e.clientX,e.clientY);const z=d&&d.closest('[data-drop]');if(z){send('drag',s.el.dataset.gid,{to:z.dataset.drop});return}}
if(g.includes('swipe')){const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');send('swipe',s.el.dataset.gid,{dir})}});
document.addEventListener('pointercancel',()=>{if(st){clearTimeout(st.timer);st=null}});
document.addEventListener('change',e=>{if(e.target.matches('[data-autosubmit]'))e.target.form.submit()});
const kb=document.querySelector('.keyboard');document.addEventListener('focusin',e=>{if(kb&&e.target.matches('input[type=text],input:not([type])')){kb.hidden=false;document.querySelectorAll('[data-covers-kb]').forEach(x=>x.dataset.covered='true')}});
const hide=document.querySelector('[data-hide-kb]');if(hide)hide.addEventListener('click',()=>{kb.hidden=true;document.activeElement.blur();document.querySelectorAll('[data-covers-kb]').forEach(x=>delete x.dataset.covered)});
})()</script>"""


def document(root: N, *, base: str, platform: str, orientation: str, online: bool, path: str, title: str,
             tabbar: N | None, dialog: N | None, scroll: bool = True, app_key: str = "quickbite", app_label: str = "QuickBite",
             keyboard: bool = False) -> str:
    ios = platform == "ios"
    font = '-apple-system,"SF Pro Text",system-ui,sans-serif' if ios else 'Roboto,"Segoe UI",system-ui,sans-serif'
    accent = "#ff5a3c"
    status = f'<div class="status"><span>9:41</span><span>{"Wi-Fi" if online else "No internet"} · 82%</span></div>'
    body = render_node(root, base) if root is not None else (
        f'<div class="content homescreen"><p class="muted">Home screen</p><div class="appicon">{e(app_label)}</div>'
        f'<p class="muted">{e(app_label)} is in the background. Use Resume app under the phone to return to it.</p></div>')
    tabs = render_node(tabbar, base) if tabbar else ""
    dlg = render_node(dialog, base) if dialog else ""
    radius = "12px" if ios else "8px"
    # an on-screen keyboard for screens that practise it: it opens when a field gets focus, like a phone's
    keyboard_html = ('<div class="keyboard"' + ("" if keyboard else " hidden") + '><span>Keyboard</span>'
                     '<button type="button" data-hide-kb>Hide keyboard</button></div>') if (keyboard or "data-covers-kb" in body) else ""
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · {e(app_label)}</title><style>
*{{box-sizing:border-box}}html,body{{margin:0;height:100%}}body{{font:15px/1.4 {font};color:#1b1b1f;background:#fff;display:flex;flex-direction:column;overflow:hidden}}
.status{{display:flex;justify-content:space-between;padding:6px 16px;font-size:12px;font-weight:600;background:{"#fff" if ios else "#f3f3f3"};color:#333}}
.content{{flex:1;overflow:{"auto" if scroll else "hidden"};padding:12px 16px 16px}}
h1{{font-size:{"30px" if ios else "22px"};margin:6px 0 12px;font-weight:{"700" if ios else "500"}}}
p{{margin:6px 0}}.banner{{background:#fff4e5;color:#7a4b00;padding:8px 10px;border-radius:{radius};font-size:13px}}
.text.muted,.muted{{color:#6b6b74;font-size:13px}}.img{{height:90px;border-radius:{radius};background:linear-gradient(135deg,#ffd8cc,#ffeadb);display:grid;place-items:center;color:#a3391f;font-weight:600;margin:8px 0}}
.field{{display:block;margin:10px 0}}.field span{{display:block;font-size:12px;color:#55555e;margin-bottom:4px}}
input{{width:100%;font:inherit;padding:10px 12px;border:1px solid #d5d5dc;border-radius:{radius};background:#fafafa}}
.btn,.tab{{font:inherit;cursor:pointer;text-decoration:none}}.btn{{display:block;width:100%;text-align:center;margin:10px 0;background:{accent};color:#fff;border:0;padding:12px;border-radius:{"12px" if ios else "24px"};font-weight:600}}
.btn.ghost{{background:transparent;color:{accent};border:1px solid {accent}}}.btn[disabled]{{opacity:.5}}form.inline{{margin:0}}
.list{{margin:8px 0}}.item{{display:block;color:inherit;text-decoration:none;padding:10px 0;border-bottom:1px solid #eee}}.item p{{margin:2px 0}}
.item form.inline{{display:inline}}.item .btn{{display:inline-block;width:auto;padding:6px 14px;margin:4px 6px 0 0;font-size:13px}}
.switchrow{{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee}}
.switch{{font:inherit;border:0;border-radius:99px;padding:4px 12px;background:#ddd;color:#333;cursor:pointer}}.switch.on{{background:{"#34c759" if ios else accent};color:#fff}}
.tabbar{{display:flex;border-top:1px solid #e5e5ea;background:#fafafa}}.tab{{flex:1;text-align:center;padding:10px 0 12px;color:#6b6b74;font-size:12px;border:0;background:none}}.tab[aria-current]{{color:{accent};font-weight:600}}
.scrim{{position:fixed;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:24px}}
.dialog{{background:{"rgba(245,245,247,.97)" if ios else "#fff"};border-radius:{"14px" if ios else "24px"};padding:{"18px 0 0" if ios else "22px"};width:100%;max-width:300px;text-align:{"center" if ios else "left"}}}
.dialog h1{{font-size:{"16px" if ios else "18px"};margin:0 16px 8px;font-weight:600}}.dialog p{{margin:0 16px 12px;font-size:13px;color:#444}}
.dialog .btn{{background:transparent;color:{"#0a84ff" if ios else "#1a73e8"};border-radius:0;margin:0;{"border-top:1px solid #d1d1d6;" if ios else "text-align:left;padding:10px 0;"}font-weight:{"400" if ios else "600"}}}
.spacer{{height:24px}}.homescreen{{background:linear-gradient(160deg,#20304a,#0d1524);color:#fff;text-align:center}}.homescreen .muted{{color:#b9c3d6}}
.toast{{position:fixed;left:50%;bottom:{"90px" if ios else "70px"};transform:translateX(-50%);background:{"rgba(30,30,32,.92)" if ios else "#323232"};color:#fff;padding:8px 14px;border-radius:{"14px" if ios else "20px"};font-size:13px;max-width:80%;text-align:center}}
.check{{font:inherit;width:24px;height:24px;border:2px solid #8a8a93;border-radius:{"12px" if ios else "4px"};background:#fff;color:#fff;cursor:pointer;padding:0}}.check.on{{background:{accent};border-color:{accent}}}
select{{width:100%;font:inherit;padding:10px 12px;border:1px solid #d5d5dc;border-radius:{radius};background:#fafafa}}input[type=range]{{padding:0;border:0;background:none;accent-color:{accent}}}
[data-g]{{touch-action:none;user-select:none;-webkit-user-select:none}}[data-g~=longpress]{{cursor:context-menu}}[data-g~=drag]{{cursor:grab}}[data-g~=swipe]{{cursor:grab}}
[data-drop]{{border:2px dashed #d5d5dc;border-radius:{radius};padding:6px 8px;margin:8px 0;min-height:70px}}
[data-covered=true]{{visibility:hidden}}.keyboard{{position:fixed;left:0;right:0;bottom:0;height:42%;background:{"#d1d3d9" if ios else "#e8eaed"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#555;font-size:13px}}
.keyboard button{{font:inherit;border:0;background:#fff;border-radius:6px;padding:6px 12px;cursor:pointer}}
.appicon{{width:64px;height:64px;margin:40px auto 8px;border-radius:16px;background:{accent};display:grid;place-items:center;font-size:10px;font-weight:700}}
</style></head><body data-path="{e(path)}" data-base="{e(base)}" class="{platform} {orientation}">{status}{body}{tabs}{dlg}
{keyboard_html}<script>try{{parent.postMessage({{type:"qa-lab-nav",app:"{app_key}",path:document.body.dataset.path,title:document.title}},"*")}}catch(e){{}}</script>
{GESTURES}</body></html>"""
