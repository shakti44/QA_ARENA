"""Mobile Testing Lab: a simulated phone running QuickBite, an inspector, locator missions and Appium automation."""
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import current_user, optional_user
from ..config import Settings, get_settings
from ..db import get_session
from ..execution import ExecutionUnavailable
from ..lab.availability import inactive_missions, require_active
from ..lab.mobile import playground, providers, quickbite, touchkit
from ..lab.mobile.appium_run import run_tests
from ..lab.mobile.device import Device
from ..lab.mobile.locators import STRATEGIES, LocatorError, find, xpath_of
from ..lab.mobile.missions import (APPIUM_BY_SLUG, APPIUM_TASKS, LOCATOR_MISSIONS, QUICKBITE_HUNT, SCENES, appium_public,
                                   locator_public, scene, score_locators)
from ..lab.mobile.ui import document
from ..lab.web import core
from ..lab.web.missions import public
from ..models import Completion, ManualTestSubmission, User
from .. import achievements
from .challenges import _record_best, _throttle
from .weblab import SubmitIn, _frame_headers, _key, mine_for, submit_mission

router = APIRouter(prefix="/lab/mobile", tags=["lab"])
APP = quickbite.APP
HUNTS = {QUICKBITE_HUNT.slug: QUICKBITE_HUNT}


def _expired(headers):
    return HTMLResponse("<!DOCTYPE html><title>Session expired</title><p style='font-family:system-ui;padding:24px'>"
                        "This practice session has expired. Reload the lab page to start a new one.</p>", 404, headers=headers)


def _device(ws, app: str = APP) -> Device:
    d = ws.apps.get(app)
    if d is None:
        d = ws.apps[app] = Device(ws, app=app)
    return d


def _state(d: Device) -> dict:
    s = d.state
    root, title, _, _ = d.roots()
    return {"platform": s.platform, "orientation": s.orientation, "online": s.online, "backgrounded": s.backgrounded,
            "screen": d.screen_name(), "title": title, "dialog": s.dialog, "logged_in": getattr(s, "logged_in", True),
            "keyboard": d.keyboard_shown()}


# ── catalogue ────────────────────────────────────────────────────────────────

@router.get("/info")
async def info():
    return {"providers": providers.public(), "strategies": STRATEGIES, "account": {"email": quickbite.ACCOUNT[0], "password": quickbite.ACCOUNT[1]},
            "scenes": SCENES}


@router.get("/missions")
async def missions(user: User | None = Depends(optional_user), session: AsyncSession = Depends(get_session)):
    best: dict[tuple[str, str], int] = {}
    if user is not None:
        rows = await session.execute(select(Completion.kind, Completion.slug, Completion.best_score)
                                     .where(Completion.user_id == user.id, Completion.kind.in_(["mission", "lab_task"])))
        best = {(k, s): b for k, s, b in rows.all()}
    off = await inactive_missions(session)
    keep = ("slug", "title", "kind", "difficulty", "summary", "technique", "xp", "bug_count", "platform")
    out = [{**{k: v for k, v in public(QUICKBITE_HUNT, quickbite.AREAS).items() if k in keep}, "best_score": best.get(("mission", QUICKBITE_HUNT.slug))}]
    out += [{**{k: v for k, v in locator_public(m).items() if k in keep}, "best_score": best.get(("mission", m.slug))} for m in LOCATOR_MISSIONS.values()]
    out += [{**{k: v for k, v in appium_public(t).items() if k in keep + ("summary",)}, "technique": "Appium with Python",
             "best_score": best.get(("lab_task", f"mobile:{t.slug}"))} for t in APPIUM_TASKS]
    return [m for m in out if m["slug"] not in off]


@router.get("/missions/{slug}")
async def mission(slug: str, session: AsyncSession = Depends(get_session)):
    await require_active(session, slug)
    if slug in HUNTS:
        return public(HUNTS[slug], quickbite.AREAS)
    if slug in LOCATOR_MISSIONS:
        return locator_public(LOCATOR_MISSIONS[slug])
    if slug in APPIUM_BY_SLUG:
        return appium_public(APPIUM_BY_SLUG[slug])
    raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")


# ── the phone ────────────────────────────────────────────────────────────────

class SessionOut(BaseModel):
    token: str
    base: str


@router.post("/session", response_model=SessionOut)
async def session_(user: User | None = Depends(optional_user), x_lab_workspace: str | None = Header(None)):
    ws = core.for_key(_key(user, x_lab_workspace))
    with ws.lock:
        _device(ws)
    return SessionOut(token=ws.token, base=f"/lab/mobile/device/{ws.token}")


def _ws(token: str):
    ws = core.for_token(token)
    if ws is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This practice session has expired. Reload the page.")
    return ws


# QuickBite lives under /device/{token}/…, TouchKit (the element playground's app) under /kit/{token}/….
PREFIX = {APP: "device", touchkit.APP: "kit"}
Action = Literal["back", "rotate", "network", "background", "resume", "permissions", "android", "ios"]


async def device_state(token: str, app: str = APP):
    ws = _ws(token)
    with ws.lock:
        return _state(_device(ws, app))


async def control(token: str, action: Action, app: str = APP):
    ws = _ws(token)
    with ws.lock:
        d = _device(ws, app)
        err = d.device(action)
        if err:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, err)
        return _state(d)


async def reset(token: str, app: str = APP):
    ws = _ws(token)
    with ws.lock:
        platform = ws.apps[app].state.platform if app in ws.apps else "android"
        if app == APP:
            ws.reset(APP)
        d = ws.apps[app] = Device(ws, platform=platform, app=app)
        return _state(d)


async def source(token: str, app: str = APP):
    ws = _ws(token)
    with ws.lock:
        d = _device(ws, app)
        return {"xml": d.source()[0], **_state(d)}


class LocateIn(BaseModel):
    strategy: str = Field(max_length=40)
    value: str = Field(max_length=2000)


def _locate(d: Device, body: LocateIn) -> dict:
    _, tree, nodes = d.source()
    try:
        found = find(tree, d.state.platform, body.strategy, body.value)
    except LocatorError as e:
        return {"count": 0, "matches": [], "error": str(e)}
    return {"count": len(found), "error": None,
            "matches": [{"xpath": xpath_of(el), "tag": el.tag, "attrs": dict(el.attrib), "id": nodes[el].id if el in nodes else None}
                        for el in found[:20]]}


async def locate(token: str, body: LocateIn, app: str = APP):
    ws = _ws(token)
    with ws.lock:
        return _locate(_device(ws, app), body)


def _render(d: Device, base: str) -> str:
    root, title, tabs, dlg = d.roots()
    s = d.state
    named = {"app_key": d.app.APP, "app_label": getattr(d.app, "LABEL", "QuickBite")}
    if root is None:
        return document(None, base=base, platform=s.platform, orientation=s.orientation, online=s.online, path="/background",
                        title="Home screen", tabbar=None, dialog=None, **named)
    return document(root, base=base, platform=s.platform, orientation=s.orientation, online=s.online, path="/" + d.screen_name(),
                    title=title, tabbar=tabs, dialog=dlg, scroll=not (s.top[0] == "checkout" and s.orientation == "landscape"), **named)


async def phone(token: str, path: str, request: Request, settings: Settings = Depends(get_settings), app: str = APP):
    """The phone's screen (HTML shown inside the device frame). Links and forms come back here."""
    headers = _frame_headers(settings)
    ws = core.for_token(token)
    if ws is None:
        return _expired(headers)
    base = f"/lab/mobile/{PREFIX[app]}/{token}"
    bits = [b for b in path.split("/") if b]
    with ws.lock:
        d = _device(ws, app)
        if request.method == "POST" and len(bits) == 2 and bits[0] == "act":
            form = {k: str(v)[:500] for k, v in (await request.form()).items() if isinstance(v, str)}
            d.act(bits[1], form)
            return RedirectResponse(base + "/screen", status_code=303, headers=headers)
        if request.method == "GET" and len(bits) == 2 and bits[0] in ("go", "tab"):
            d.open(f"/{bits[0]}/{bits[1]}" + (f"?{request.url.query}" if request.url.query else ""))
            return RedirectResponse(base + "/screen", status_code=303, headers=headers)
        return HTMLResponse(_render(d, base), headers=headers)


def _routes(app: str):
    """Registers state/control/reset/source/locate/screen routes for one app."""
    pre = f"/{PREFIX[app]}/{{token}}"

    async def _state_r(token: str):
        return await device_state(token, app)

    async def _control_r(token: str, action: Action):
        return await control(token, action, app)

    async def _reset_r(token: str):
        return await reset(token, app)

    async def _source_r(token: str):
        return await source(token, app)

    async def _locate_r(token: str, body: LocateIn):
        return await locate(token, body, app)

    async def _phone_r(token: str, path: str, request: Request, settings: Settings = Depends(get_settings)):
        return await phone(token, path, request, settings, app)

    router.add_api_route(pre + "/state", _state_r, methods=["GET"], name=f"{app}_state")
    router.add_api_route(pre + "/control/{action}", _control_r, methods=["POST"], name=f"{app}_control")
    router.add_api_route(pre + "/reset", _reset_r, methods=["POST"], name=f"{app}_reset")
    router.add_api_route(pre + "/source", _source_r, methods=["GET"], name=f"{app}_source")
    router.add_api_route(pre + "/locate", _locate_r, methods=["POST"], name=f"{app}_locate")
    router.add_api_route(pre + "/{path:path}", _phone_r, methods=["GET", "POST"], response_class=HTMLResponse,
                         include_in_schema=False, name=f"{app}_phone")


_routes(APP)
_routes(touchkit.APP)


@router.get("/playground")
async def playground_list():
    """The mobile element playground: TouchKit screens with tasks, tips and Appium tests (all run by our tests)."""
    return {"app": {"package": touchkit.PACKAGE, "bundle_id": touchkit.BUNDLE}, "elements": playground.public()}


# ── locator scenes (read-only screens for locator missions) ──────────────────

@router.get("/scenes/{platform}/{name}", response_class=HTMLResponse, include_in_schema=False)
async def scene_html(platform: Literal["android", "ios"], name: str, settings: Settings = Depends(get_settings)):
    if name not in SCENES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such screen")
    html = _render(scene(name, platform), "")
    html = html.replace("</style>", "body{pointer-events:none}</style>", 1)  # a picture of the screen, not interactive
    return HTMLResponse(html, headers=_frame_headers(settings))


@router.get("/scenes/{platform}/{name}/source")
async def scene_source(platform: Literal["android", "ios"], name: str):
    if name not in SCENES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such screen")
    return {"xml": scene(name, platform).source()[0]}


@router.post("/scenes/{platform}/{name}/locate")
async def scene_locate(platform: Literal["android", "ios"], name: str, body: LocateIn):
    if name not in SCENES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such screen")
    return _locate(scene(name, platform), body)


# ── submissions ──────────────────────────────────────────────────────────────

class LocatorAnswer(BaseModel):
    strategy: str = Field(max_length=40)
    value: str = Field(max_length=2000)


class MobileSubmitIn(SubmitIn):
    answers: dict[str, LocatorAnswer] = Field(default_factory=dict, max_length=20)


@router.post("/missions/{slug}/submit")
async def submit(slug: str, body: MobileSubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    if slug in HUNTS:
        return await submit_mission(HUNTS[slug], set(quickbite.AREAS), body, user, session)
    m = LOCATOR_MISSIONS.get(slug)
    if m is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    await require_active(session, slug)
    answers = {k: v.model_dump() for k, v in body.answers.items() if k in {t.key for t in m.targets}}
    if not any(a["value"].strip() for a in answers.values()):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Write at least one locator before submitting.")
    result = score_locators(m, answers)
    sub = ManualTestSubmission(user_id=user.id, mission_slug=slug, test_cases=[{"key": k, **a} for k, a in answers.items()],
                               score=result["score"], breakdown={"rows": result["rows"]})
    session.add(sub)
    xp, best = await _record_best(session, user, "mission", slug, result["score"], m.xp)
    await session.flush()
    new = await achievements.check(session, user.id)
    sub.xp_awarded = xp
    await session.commit()
    return {**result, "xp_awarded": xp, "best_score": best, "submission_id": sub.id, "new_achievements": new}


@router.get("/missions/{slug}/mine")
async def mine(slug: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    if slug not in HUNTS and slug not in LOCATOR_MISSIONS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    return await mine_for(slug, user, session)


# ── Appium ───────────────────────────────────────────────────────────────────

class RunIn(BaseModel):
    code: str = Field(max_length=50_000)
    task: str | None = Field(None, max_length=60)


@router.post("/appium/run")
async def appium_run(body: RunIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Runs Appium tests on the simulated phone. With a task, also checks it and awards XP once it's done."""
    _throttle(user)
    task = APPIUM_BY_SLUG.get(body.task) if body.task else None
    if body.task and task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such task")
    try:
        result = await run_tests(body.code)
    except ExecutionUnavailable as e:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(e)) from e
    journal = result.pop("journal")
    out = {**result, "task": None}
    if task is not None and result["status"] != "invalid":
        missing = task.check(result, journal)
        xp = 0
        if missing is None:
            xp, _ = await _record_best(session, user, "lab_task", f"mobile:{task.slug}", 100, task.xp)
            await session.flush()
            out["new_achievements"] = await achievements.check(session, user.id)
            await session.commit()
        out["task"] = {"slug": task.slug, "done": missing is None, "missing": missing, "xp_awarded": xp}
    return out
