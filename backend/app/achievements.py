"""Badges. Each one is a rule over a learner's stored, server-scored records, with a target so the UI can
show progress. `check` awards whatever a learner has newly reached; it's called after scored actions and
when achievements are read, so nothing depends on the browser telling us what happened."""
from dataclasses import dataclass

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from . import scoring
from .lab.sql.tasks import TASKS as SQL_TASKS
from .lab.tasks import TASKS as API_TASKS
from .models import (Achievement, BugReport, Certificate, Completion, Contest, ContestEntry, LessonProgress, ManualTestSubmission, MockInterview, QuestionState,
                     Submission, UserAchievement, XpEvent)


@dataclass(frozen=True)
class Badge:
    slug: str
    title: str
    description: str
    icon: str  # lucide icon name, mapped in the frontend
    tier: str
    metric: str
    target: int


BADGES = [
    Badge("first-solve", "First green build", "Fully solve your first coding challenge.", "code", "bronze", "challenges_solved", 1),
    Badge("solver-10", "Ten for ten", "Fully solve 10 coding challenges.", "code", "silver", "challenges_solved", 10),
    Badge("polyglot", "Polyglot", "Fully solve a challenge in Python and another in Java.", "languages", "silver", "polyglot", 1),
    Badge("first-bug", "First bug", "Report a planted bug that the lab confirms.", "bug", "bronze", "bugs_found", 1),
    Badge("bug-hunter", "Bug hunter", "Find 10 different planted bugs across the labs.", "bug", "silver", "bugs_found", 10),
    Badge("nothing-gets-past", "Nothing gets past you", "Score 100% on a lab mission.", "shield", "gold", "missions_perfect", 1),
    Badge("first-request", "First request", "Complete an API Testing Lab task.", "send", "bronze", "api_tasks", 1),
    Badge("api-explorer", "API explorer", "Complete every API Testing Lab task.", "send", "silver", "api_tasks", len(API_TASKS)),
    Badge("hello-device", "Hello, device", "Complete an Appium task in the Mobile Testing Lab.", "smartphone", "bronze", "appium_tasks", 1),
    Badge("data-detective", "Data detective", "Complete a SQL Testing Lab task.", "database", "bronze", "sql_tasks", 1),
    Badge("data-doctor", "Data doctor", "Complete every SQL Testing Lab task.", "database", "silver", "sql_tasks", len(SQL_TASKS)),
    Badge("bookworm", "Bookworm", "Complete 10 lessons.", "book", "bronze", "lessons", 10),
    Badge("scholar", "Scholar", "Complete 50 lessons.", "book", "silver", "lessons", 50),
    Badge("sharp-mind", "Sharp mind", "Answer 50 interview questions correctly.", "brain", "bronze", "correct_answers", 50),
    Badge("interview-ready", "Interview ready", "Answer 250 interview questions correctly.", "brain", "silver", "correct_answers", 250),
    Badge("under-pressure", "Under pressure", "Finish a timed mock interview.", "timer", "bronze", "mocks", 1),
    Badge("contender", "Contender", "Score points in a weekly contest.", "trophy", "bronze", "contests_scored", 1),
    Badge("clean-sweep", "Clean sweep", "Score full marks in a weekly contest.", "trophy", "gold", "contests_perfect", 1),
    Badge("certified", "Certified", "Earn a QA Arena skill certificate.", "award", "silver", "certificates", 1),
    Badge("triple-certified", "Triple certified", "Earn three skill certificates.", "award", "gold", "certificates", 3),
    Badge("daily-habit", "Daily habit", "Solve a daily challenge on its day.", "calendar", "bronze", "daily_solved", 1),
    Badge("daily-week", "Seven dailies", "Solve 7 daily challenges.", "calendar", "silver", "daily_solved", 7),
    Badge("streak-3", "On a roll", "Practise 3 days in a row.", "flame", "bronze", "longest_streak", 3),
    Badge("streak-7", "Week streak", "Practise 7 days in a row.", "flame", "silver", "longest_streak", 7),
    Badge("streak-30", "Unstoppable", "Practise 30 days in a row.", "flame", "gold", "longest_streak", 30),
    Badge("xp-100", "Getting started", "Earn 100 XP.", "zap", "bronze", "xp", 100),
    Badge("xp-500", "Rising tester", "Earn 500 XP.", "zap", "silver", "xp", 500),
    Badge("xp-2000", "QA veteran", "Earn 2,000 XP.", "zap", "gold", "xp", 2000),
    Badge("all-rounder", "All-rounder", "Earn XP in every skill area.", "star", "gold", "categories", len(scoring.CATEGORIES)),
]
BY_SLUG = {b.slug: b for b in BADGES}


async def seed_achievements(session: AsyncSession) -> int:
    for i, b in enumerate(BADGES):
        row = dict(slug=b.slug, title=b.title, description=b.description, icon=b.icon, tier=b.tier, sort_order=i)
        await session.execute(insert(Achievement).values(**row).on_conflict_do_update(index_elements=["slug"], set_=row))
    return len(BADGES)


async def metrics(session: AsyncSession, user_id) -> dict[str, int]:
    count = lambda q: session.scalar(q)  # noqa: E731
    solved = select(Submission.language, func.count(Submission.challenge_slug.distinct())).where(
        Submission.user_id == user_id, Submission.mode == "submit", Submission.score == 100).group_by(Submission.language)
    by_lang = dict((await session.execute(solved)).all())
    bugs = select(func.count()).select_from(
        select(ManualTestSubmission.mission_slug, BugReport.matched_bug).join(BugReport, BugReport.submission_id == ManualTestSubmission.id)
        .where(ManualTestSubmission.user_id == user_id, BugReport.matched_bug.is_not(None)).distinct().subquery())
    lab = lambda *cond: select(func.count()).select_from(Completion).where(Completion.user_id == user_id, Completion.kind == "lab_task", *cond)  # noqa: E731
    cats = await scoring.xp_by_category(session, user_id)
    _, longest = scoring.streaks(await scoring.all_active_days(session, user_id))
    return {
        "challenges_solved": await count(select(func.count()).select_from(Completion).where(
            Completion.user_id == user_id, Completion.kind == "challenge", Completion.best_score == 100)) or 0,
        "polyglot": min(by_lang.get("python", 0), by_lang.get("java", 0), 1),
        "bugs_found": await count(bugs) or 0,
        "missions_perfect": await count(select(func.count()).select_from(Completion).where(
            Completion.user_id == user_id, Completion.kind == "mission", Completion.best_score == 100)) or 0,
        "api_tasks": await count(lab(Completion.slug.not_like("mobile:%"), Completion.slug.not_like("sql:%"))) or 0,
        "appium_tasks": await count(lab(Completion.slug.like("mobile:%"))) or 0,
        "sql_tasks": await count(lab(Completion.slug.like("sql:%"))) or 0,
        "lessons": await count(select(func.count()).select_from(LessonProgress).where(LessonProgress.user_id == user_id)) or 0,
        "correct_answers": await count(select(func.count()).select_from(QuestionState).where(
            QuestionState.user_id == user_id, QuestionState.is_correct)) or 0,
        "mocks": await count(select(func.count()).select_from(MockInterview).where(MockInterview.user_id == user_id)) or 0,
        "daily_solved": await count(select(func.count()).select_from(XpEvent).where(XpEvent.user_id == user_id, XpEvent.source == "daily")) or 0,
        "longest_streak": longest,
        "certificates": await count(select(func.count()).select_from(Certificate).where(Certificate.user_id == user_id)) or 0,
        "contests_scored": await count(select(func.count()).select_from(ContestEntry).where(
            ContestEntry.user_id == user_id, ContestEntry.points > 0)) or 0,
        "contests_perfect": sum(1 for pts, items in (await session.execute(
            select(ContestEntry.points, Contest.items).join(Contest, Contest.slug == ContestEntry.contest_slug)
            .where(ContestEntry.user_id == user_id, ContestEntry.points > 0))).all() if pts == sum(i["points"] for i in items)),
        "xp": sum(cats.values()),
        "categories": sum(1 for v in cats.values() if v > 0),
    }


async def check(session: AsyncSession, user_id, m: dict[str, int] | None = None) -> list[dict]:
    """Awards newly reached badges; returns them (title etc.) so a response can announce them."""
    m = m or await metrics(session, user_id)
    have = set(await session.scalars(select(UserAchievement.achievement_slug).where(UserAchievement.user_id == user_id)))
    new = [b for b in BADGES if b.slug not in have and m.get(b.metric, 0) >= b.target]
    for b in new:
        await session.execute(insert(UserAchievement).values(user_id=user_id, achievement_slug=b.slug).on_conflict_do_nothing())
    return [{"slug": b.slug, "title": b.title, "tier": b.tier, "icon": b.icon} for b in new]


async def listing(session: AsyncSession, user_id, with_progress: bool = True) -> list[dict]:
    m = await metrics(session, user_id) if with_progress else {}
    if with_progress:
        await check(session, user_id, m)
    earned = dict((await session.execute(select(UserAchievement.achievement_slug, UserAchievement.earned_at)
                                         .where(UserAchievement.user_id == user_id))).all())
    out = []
    for b in BADGES:
        item = {"slug": b.slug, "title": b.title, "description": b.description, "icon": b.icon, "tier": b.tier,
                "earned_at": earned.get(b.slug)}
        if with_progress:
            item.update(progress=min(m.get(b.metric, 0), b.target), target=b.target)
        out.append(item)
    return out
