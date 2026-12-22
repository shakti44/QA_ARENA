"""Skill certificates: finish every lesson in a track, then pass a timed final assessment (15 questions drawn from
that track, 25 minutes, 70% to pass). Passing issues a certificate with a public page at /certificate/{code}.

Answers are scored here. Learners see which questions they got wrong after submitting, but not the right options,
so the pool stays useful for the next attempt. A failed attempt can be retaken after a cooldown.
"""
import random
import secrets
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements
from ..auth import current_user
from ..db import get_session
from ..models import Certificate, CertificateAttempt, Lesson, LessonProgress, Question, Track, User, UserProfile

router = APIRouter(tags=["certificates"])
QUESTIONS, MINUTES, PASS_MARK = 15, 25, 70
GRACE = timedelta(seconds=60)  # network slack after the deadline
COOLDOWN = timedelta(hours=24)


def _now() -> datetime:
    return datetime.now(UTC)


async def _track(session: AsyncSession, slug: str) -> Track:
    t = await session.get(Track, slug)
    if t is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such track")
    return t


async def _lessons(session: AsyncSession, user_id, track: str | None = None) -> dict[str, tuple[int, int]]:
    """{track: (lessons done, lessons in track)} over published lessons."""
    f = (Lesson.published,) + ((Lesson.track_slug == track,) if track else ())
    total = dict((await session.execute(select(Lesson.track_slug, func.count()).where(*f).group_by(Lesson.track_slug))).all())
    done = dict((await session.execute(select(Lesson.track_slug, func.count()).join(LessonProgress, LessonProgress.lesson_id == Lesson.id)
                                       .where(*f, LessonProgress.user_id == user_id).group_by(Lesson.track_slug))).all())
    return {t: (done.get(t, 0), n) for t, n in total.items()}


async def _pool(session: AsyncSession, track: str | None = None) -> dict[str, int]:
    f = (Question.active, Question.learn_track.is_not(None)) + ((Question.learn_track == track,) if track else ())
    return dict((await session.execute(select(Question.learn_track, func.count()).where(*f).group_by(Question.learn_track))).all())


def _attempt_out(a: CertificateAttempt, questions: list[Question]) -> dict:
    by_id = {q.id: q for q in questions}
    return {"id": a.id, "track": a.track_slug, "started_at": a.started_at, "deadline": a.deadline, "pass_mark": PASS_MARK,
            "questions": [{"id": q.id, "topic": q.topic, "difficulty": q.difficulty, "prompt": q.prompt, "code": q.code, "options": q.options}
                          for q in (by_id[i] for i in a.question_ids if i in by_id)]}


@router.get("/me/certificates")
async def overview(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Every track with the learner's progress towards its certificate."""
    lessons, pool = await _lessons(session, user.id), await _pool(session)
    certs = {c.track_slug: c for c in await session.scalars(select(Certificate).where(Certificate.user_id == user.id))}
    attempts = list(await session.scalars(select(CertificateAttempt).where(CertificateAttempt.user_id == user.id)
                                          .order_by(CertificateAttempt.started_at.desc())))
    now, out = _now(), []
    for t in await session.scalars(select(Track).order_by(Track.stage, Track.position)):
        done, total = lessons.get(t.slug, (0, 0))
        last = next((a for a in attempts if a.track_slug == t.slug), None)
        open_attempt = last if last and last.submitted_at is None and last.deadline + GRACE > now else None
        retry_at = last.submitted_at + COOLDOWN if last and last.passed is False and last.submitted_at and last.submitted_at + COOLDOWN > now else None
        c = certs.get(t.slug)
        out.append({"track": t.slug, "title": t.title, "level": t.level, "lessons_done": done, "lessons_total": total,
                    "questions": pool.get(t.slug, 0), "available": pool.get(t.slug, 0) >= QUESTIONS,
                    "certificate": {"code": c.code, "score": c.score, "issued_at": c.issued_at} if c else None,
                    "attempt_id": open_attempt.id if open_attempt else None, "retry_at": retry_at,
                    "last_score": last.score if last and last.submitted_at else None})
    return {"tracks": out, "rules": {"questions": QUESTIONS, "minutes": MINUTES, "pass_mark": PASS_MARK, "cooldown_hours": int(COOLDOWN.total_seconds() // 3600)}}


@router.post("/me/certificates/{track}/attempts")
async def start(track: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    t = await _track(session, track)
    if await session.scalar(select(Certificate.code).where(Certificate.user_id == user.id, Certificate.track_slug == t.slug)):
        raise HTTPException(status.HTTP_409_CONFLICT, "You already hold this certificate.")
    done, total = (await _lessons(session, user.id, t.slug)).get(t.slug, (0, 0))
    if total == 0 or done < total:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Finish every lesson in {t.title} first ({done} of {total} done).")
    last = await session.scalar(select(CertificateAttempt).where(CertificateAttempt.user_id == user.id, CertificateAttempt.track_slug == t.slug)
                                .order_by(CertificateAttempt.started_at.desc()).limit(1))
    now = _now()
    if last and last.submitted_at is None and last.deadline + GRACE > now:  # resume the one already running
        qs = list(await session.scalars(select(Question).where(Question.id.in_(last.question_ids))))
        return _attempt_out(last, qs)
    if last and last.passed is False and last.submitted_at and last.submitted_at + COOLDOWN > now:
        raise HTTPException(status.HTTP_409_CONFLICT, "You can retake this assessment 24 hours after your last attempt.")
    ids = list(await session.scalars(select(Question.id).where(Question.active, Question.learn_track == t.slug).order_by(Question.id)))
    if len(ids) < QUESTIONS:
        raise HTTPException(status.HTTP_409_CONFLICT, "This track doesn't have enough questions for an assessment yet.")
    chosen = random.SystemRandom().sample(ids, QUESTIONS)
    a = CertificateAttempt(user_id=user.id, track_slug=t.slug, question_ids=chosen, started_at=now, deadline=now + timedelta(minutes=MINUTES))
    session.add(a)
    await session.commit()
    qs = list(await session.scalars(select(Question).where(Question.id.in_(chosen))))
    return _attempt_out(a, qs)


async def _own_attempt(session: AsyncSession, user: User, attempt_id: int) -> CertificateAttempt:
    a = await session.get(CertificateAttempt, attempt_id, with_for_update=True)
    if a is None or a.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such assessment")
    return a


@router.get("/me/certificates/attempts/{attempt_id}")
async def resume(attempt_id: int, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    a = await _own_attempt(session, user, attempt_id)
    if a.submitted_at is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "This assessment has been submitted.")
    qs = list(await session.scalars(select(Question).where(Question.id.in_(a.question_ids))))
    return _attempt_out(a, qs)


class SubmitIn(BaseModel):
    answers: dict[str, int] = Field(max_length=QUESTIONS)


@router.post("/me/certificates/attempts/{attempt_id}/submit")
async def submit(attempt_id: int, body: SubmitIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    a = await _own_attempt(session, user, attempt_id)
    if a.submitted_at is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "This assessment has already been submitted.")
    now = _now()
    late = now > a.deadline + GRACE
    answers = {} if late else {k: v for k, v in body.answers.items() if k in a.question_ids}  # late: nothing counts
    qs = {q.id: q for q in await session.scalars(select(Question).where(Question.id.in_(a.question_ids)))}
    results = [{"id": i, "topic": qs[i].topic, "answered": i in answers, "correct": answers.get(i) == qs[i].correct_option}
               for i in a.question_ids if i in qs]
    correct = sum(r["correct"] for r in results)
    score = round(100 * correct / len(a.question_ids))
    a.submitted_at, a.answers, a.correct, a.score, a.passed = now, answers, correct, score, score >= PASS_MARK
    cert = None
    if a.passed:
        t = await _track(session, a.track_slug)
        cert = Certificate(code=secrets.token_hex(6).upper(), user_id=user.id, track_slug=t.slug,
                           holder_name=user.profile.display_name, score=score, attempt_id=a.id)
        session.add(cert)
    await session.flush()
    new = await achievements.check(session, user.id)
    await session.commit()
    return {"score": score, "correct": correct, "total": len(a.question_ids), "passed": a.passed, "late": late, "pass_mark": PASS_MARK,
            "results": results, "certificate": cert.code if cert else None, "retry_at": None if a.passed else now + COOLDOWN,
            "new_achievements": new}


@router.get("/certificates/{code}")
async def public(code: str, session: AsyncSession = Depends(get_session)):
    """The public record behind a certificate link: anyone can verify it."""
    row = (await session.execute(select(Certificate, Track.title, Track.level, UserProfile.username, UserProfile.is_public)
                                 .join(Track, Track.slug == Certificate.track_slug).join(UserProfile, UserProfile.user_id == Certificate.user_id)
                                 .where(Certificate.code == code.upper()))).first()
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No certificate with that code")
    c, title, level, username, is_public = row
    lessons = await session.scalar(select(func.count()).select_from(Lesson).where(Lesson.track_slug == c.track_slug, Lesson.published))
    return {"code": c.code, "holder_name": c.holder_name, "username": username if is_public else None, "track": c.track_slug,
            "track_title": title, "level": level, "score": c.score, "issued_at": c.issued_at, "lessons": lessons,
            "assessment": {"questions": QUESTIONS, "minutes": MINUTES, "pass_mark": PASS_MARK}}
