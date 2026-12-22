"""Admin: Virtual QA Lab missions and tasks. Definitions and planted bugs are code (reviewed and tested);
admins switch missions on and off and see how learners really do, from stored submissions."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..lab.api_hunt import API_HUNT
from ..lab.capstone import CAPSTONE
from ..lab.mobile.missions import APPIUM_TASKS, LOCATOR_MISSIONS, QUICKBITE_HUNT
from ..lab.sql.tasks import TASKS as SQL_TASKS
from ..lab.tasks import TASKS as API_TASKS
from ..lab.web.missions import ALL as WEB_MISSIONS
from ..lab.web.missions import BugHunt
from ..models import BugReport, Completion, ManualTestSubmission, Mission, User, UserProfile
from .admin import require_admin

router = APIRouter(prefix="/admin/labs", tags=["admin"])

DEFS = {m.slug: ("web", m) for m in WEB_MISSIONS} | {QUICKBITE_HUNT.slug: ("mobile", QUICKBITE_HUNT)} | \
       {m.slug: ("mobile", m) for m in LOCATOR_MISSIONS.values()} | {API_HUNT.slug: ("api", API_HUNT)} | {CAPSTONE.slug: ("capstone", CAPSTONE)}


async def _mission_stats(session: AsyncSession) -> dict[str, dict]:
    rows = await session.execute(
        select(ManualTestSubmission.mission_slug, func.count(), func.count(ManualTestSubmission.user_id.distinct()),
               func.avg(ManualTestSubmission.score)).group_by(ManualTestSubmission.mission_slug))
    stats = {s: {"attempts": n, "learners": u, "avg_score": round(float(a)) if a is not None else None} for s, n, u, a in rows}
    perfect = await session.execute(select(Completion.slug, func.count()).where(Completion.kind == "mission", Completion.best_score == 100)
                                    .group_by(Completion.slug))
    for s, n in perfect:
        stats.setdefault(s, {}).update(perfect=n)
    return stats


@router.get("")
async def overview(_: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    rows = {m.slug: m for m in await session.scalars(select(Mission))}
    stats = await _mission_stats(session)
    missions = []
    for slug, (lab, m) in DEFS.items():
        row = rows.get(slug)
        s = stats.get(slug, {})
        missions.append({"slug": slug, "title": m.title, "lab": lab, "kind": m.kind, "difficulty": m.difficulty, "xp": m.xp,
                         "technique": m.technique, "active": row.active if row else True, "seeded": row is not None,
                         "attempts": s.get("attempts", 0), "learners": s.get("learners", 0), "avg_score": s.get("avg_score"),
                         "perfect": s.get("perfect", 0)})
    done = dict((await session.execute(select(Completion.slug, func.count()).where(Completion.kind == "lab_task", Completion.best_score == 100)
                                       .group_by(Completion.slug))).all())
    tasks = [{"lab": "api", "slug": t.slug, "title": t.title, "level": t.level, "xp": t.xp, "learners_done": done.get(t.slug, 0)} for t in API_TASKS]
    tasks += [{"lab": "mobile", "slug": t.slug, "title": t.title, "level": t.difficulty, "xp": t.xp,
               "learners_done": done.get(f"mobile:{t.slug}", 0)} for t in APPIUM_TASKS]
    tasks += [{"lab": "sql", "slug": t.slug, "title": t.title, "level": t.level, "xp": t.xp,
               "learners_done": done.get(f"sql:{t.slug}", 0)} for t in SQL_TASKS]
    return {"missions": missions, "tasks": tasks}


class MissionPatch(BaseModel):
    active: bool


@router.patch("/missions/{slug}")
async def set_active(slug: str, body: MissionPatch, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    row = await session.get(Mission, slug)
    if row is None or slug not in DEFS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission (run the seed if it's new)")
    row.active = body.active
    await session.commit()
    return {"slug": slug, "active": row.active}


@router.get("/missions/{slug}")
async def mission_detail(slug: str, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    if slug not in DEFS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such mission")
    lab, m = DEFS[slug]
    row = await session.get(Mission, slug)
    s = (await _mission_stats(session)).get(slug, {})
    subs = list(await session.scalars(select(ManualTestSubmission).where(ManualTestSubmission.mission_slug == slug)
                                      .order_by(ManualTestSubmission.created_at.desc()).limit(40)))
    names = {}
    if subs:
        names = dict((await session.execute(select(UserProfile.user_id, UserProfile.username)
                                            .where(UserProfile.user_id.in_({x.user_id for x in subs})))).all())
    out = {"slug": slug, "title": m.title, "lab": lab, "kind": m.kind, "difficulty": m.difficulty, "xp": m.xp, "summary": m.summary,
           "requirements": m.requirements, "active": row.active if row else True,
           "attempts": s.get("attempts", 0), "learners": s.get("learners", 0), "avg_score": s.get("avg_score"), "perfect": s.get("perfect", 0)}

    if isinstance(m, BugHunt):
        found = dict((await session.execute(
            select(BugReport.matched_bug, func.count(ManualTestSubmission.user_id.distinct()))
            .join(ManualTestSubmission, BugReport.submission_id == ManualTestSubmission.id)
            .where(ManualTestSubmission.mission_slug == slug, BugReport.matched_bug.is_not(None))
            .group_by(BugReport.matched_bug))).all())
        out["bugs"] = [{"key": b.key, "title": b.title, "areas": b.areas, "categories": b.categories, "severity": b.severity,
                        "found_by": found.get(b.key, 0)} for b in m.bugs]
        unmatched = await session.scalar(
            select(func.count()).select_from(BugReport).join(ManualTestSubmission, BugReport.submission_id == ManualTestSubmission.id)
            .where(ManualTestSubmission.mission_slug == slug, BugReport.matched_bug.is_(None)))
        out["unmatched_reports"] = unmatched or 0
    elif slug in LOCATOR_MISSIONS:
        right: dict[str, int] = {}
        for sub in subs:
            for r in (sub.breakdown or {}).get("rows", []):
                right[r["key"]] = right.get(r["key"], 0) + bool(r.get("correct"))
        out["targets"] = [{"key": t.key, "label": t.label, "scene": t.scene, "element": t.node_id or "(system alert button)",
                           "points": t.points, "correct_in_recent": right.get(t.key, 0)} for t in m.targets]
    elif m is CAPSTONE:
        out["requirements"] = list(m.requirements)
        out["plants"] = "Six per learner, from the learner's own seed (two per layer); see app/lab/capstone.py."
    else:
        out["coverage"] = [{"key": c.key, "label": c.label, "points": c.points} for c in m.coverage]

    out["submissions"] = [{
        "id": x.id, "user": names.get(x.user_id, "unknown"), "score": x.score, "xp_awarded": x.xp_awarded, "created_at": x.created_at,
        "reports": [{"title": r.title, "area": r.area, "category": r.category, "severity": r.severity, "priority": r.priority,
                     "steps": r.steps, "expected": r.expected, "actual": r.actual, "matched_bug": r.matched_bug, "quality": r.quality}
                    for r in x.bug_reports],
        "rows": x.test_cases if not x.bug_reports else [],
    } for x in subs]
    return out
