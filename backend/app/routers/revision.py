"""Smart revision for the signed-in learner: which interview questions are due, and recording reviews.

Questions enter revision from what the learner already did: every question they've answered (in any mode) and every
bookmark. Reviews are scored here from the database and recorded as `review` attempts (so they count as activity
for streaks, but give no XP).
"""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import distinct_on, insert
from sqlalchemy.ext.asyncio import AsyncSession

from .. import revision
from ..auth import current_user
from ..db import get_session
from ..models import Bookmark, Question, QuestionAttempt, ReviewCard, User

router = APIRouter(prefix="/me/revision", tags=["me"])
QUEUE = 50


def _now() -> datetime:
    return datetime.now(timezone.utc)


async def _enrol(session: AsyncSession, user: User) -> None:
    """Make cards for answered or bookmarked questions that don't have one yet (from the latest answer)."""
    has = select(ReviewCard.question_id).where(ReviewCard.user_id == user.id)
    latest = (await session.execute(
        select(QuestionAttempt.question_id, QuestionAttempt.is_correct, QuestionAttempt.created_at)
        .ext(distinct_on(QuestionAttempt.question_id))
        .join(Question, Question.id == QuestionAttempt.question_id)
        .where(QuestionAttempt.user_id == user.id, QuestionAttempt.mode != "review", Question.active,
               QuestionAttempt.question_id.not_in(has))
        .order_by(QuestionAttempt.question_id, QuestionAttempt.created_at.desc()))).all()
    rows = []
    for qid, ok, at in latest:
        box, due = revision.first_seen(ok, at)
        rows.append({"user_id": user.id, "question_id": qid, "box": box, "due_at": due, "reviews": 0, "lapses": 0})
    seen = {r["question_id"] for r in rows}
    marked = (await session.scalars(
        select(Bookmark.question_id).join(Question, Question.id == Bookmark.question_id)
        .where(Bookmark.user_id == user.id, Question.active, Bookmark.question_id.not_in(has)))).all()
    now = _now()
    rows += [{"user_id": user.id, "question_id": q, "box": 0, "due_at": now, "reviews": 0, "lapses": 0} for q in marked if q not in seen]
    if rows:
        await session.execute(insert(ReviewCard).values(rows).on_conflict_do_nothing())


async def _summary(session: AsyncSession, user: User) -> dict:
    now = _now()
    active = (ReviewCard.user_id == user.id, Question.active)
    base = select(ReviewCard).join(Question, Question.id == ReviewCard.question_id).where(*active)
    due = (await session.scalars(base.where(ReviewCard.due_at <= now).order_by(ReviewCard.box, ReviewCard.due_at).limit(QUEUE))).all()
    due_count = await session.scalar(select(func.count()).select_from(base.where(ReviewCard.due_at <= now).subquery()))
    boxes = dict((await session.execute(
        select(ReviewCard.box, func.count()).join(Question, Question.id == ReviewCard.question_id).where(*active)
        .group_by(ReviewCard.box))).all())
    today = now.date()
    day = func.date(func.timezone("UTC", ReviewCard.due_at))
    upcoming_rows = (await session.execute(
        select(day, func.count())
        .join(Question, Question.id == ReviewCard.question_id)
        .where(*active, ReviewCard.due_at > now, ReviewCard.due_at < datetime.combine(today + timedelta(days=8), datetime.min.time(), timezone.utc))
        .group_by(day))).all()
    by_day = {d: n for d, n in upcoming_rows}
    reviewed_today = await session.scalar(select(func.count()).select_from(QuestionAttempt).where(
        QuestionAttempt.user_id == user.id, QuestionAttempt.mode == "review",
        QuestionAttempt.created_at >= datetime.combine(today, datetime.min.time(), timezone.utc)))
    return {
        "due": [c.question_id for c in due],
        "due_count": due_count or 0,
        "total": sum(boxes.values()),
        "mastered": sum(n for b, n in boxes.items() if b >= revision.MASTERED_BOX),
        "boxes": [boxes.get(b, 0) for b in range(revision.MAX_BOX + 1)],
        "upcoming": [{"date": (today + timedelta(days=i)).isoformat(), "count": by_day.get(today + timedelta(days=i), 0)} for i in range(8)],
        "reviewed_today": reviewed_today or 0,
        "intervals_days": list(revision.INTERVALS_DAYS),
    }


@router.get("")
async def overview(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await _enrol(session, user)
    await session.commit()
    return await _summary(session, user)


class ReviewIn(BaseModel):
    choice: int = Field(ge=0, le=9)


async def _card(session: AsyncSession, user: User, qid: str) -> tuple[Question, ReviewCard]:
    q = await session.get(Question, qid)
    if q is None or not q.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown question")
    card = await session.get(ReviewCard, (user.id, qid))
    if card is None:
        card = ReviewCard(user_id=user.id, question_id=qid, box=0, due_at=_now(), reviews=0, lapses=0)
        session.add(card)
    return q, card


@router.post("/{qid}")
async def review(qid: str, body: ReviewIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    q, card = await _card(session, user, qid)
    if body.choice >= len(q.options):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Choice out of range")
    ok = body.choice == q.correct_option
    now = _now()
    session.add(QuestionAttempt(user_id=user.id, question_id=qid, chosen_option=body.choice, is_correct=ok, mode="review"))
    was_due = card.due_at <= now
    if was_due or not ok:  # answering early and right doesn't move it up: only reviews at the right time count
        card.box, card.due_at = revision.after_review(card.box, ok, now)
    card.reviews += 1
    card.lapses += not ok
    card.last_reviewed_at = now
    await session.commit()
    return {"question_id": qid, "correct": ok, "correct_option": q.correct_option, "box": card.box, "due_at": card.due_at}


@router.post("/{qid}/known")
async def mark_known(qid: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """"I know this": straight to the top box, back in three months."""
    _, card = await _card(session, user, qid)
    card.box = revision.MAX_BOX
    card.due_at = _now() + timedelta(days=revision.INTERVALS_DAYS[-1])
    await session.commit()
    return {"question_id": qid, "box": card.box, "due_at": card.due_at}
