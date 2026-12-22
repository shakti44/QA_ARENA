"""The signed-in learner: profile, synced state (lessons, answers, bookmarks), answers and mock interviews.

Answers are scored here from the database, never trusted from the client.
"""
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from .. import achievements
from ..auth import current_user
from ..db import get_session
from ..models import AdminUser, Bookmark, Lesson, LessonProgress, MockInterview, Question, QuestionAttempt, QuestionState, User, UserProfile
from ..schemas import AnswerIn, AnswerOut, MeOut, MockIn, MockOut, ProfileUpdate, StateOut, SyncIn

router = APIRouter(prefix="/me", tags=["me"])


def _me(user: User, is_admin: bool = False) -> MeOut:
    p = user.profile
    return MeOut(email=user.email, plan=user.plan, is_admin=is_admin, username=p.username, display_name=p.display_name, headline=p.headline,
                 bio=p.bio, location=p.location, experience=p.experience, skills=p.skills, is_public=p.is_public)


@router.get("", response_model=MeOut)
async def get_me(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return _me(user, await session.get(AdminUser, user.id) is not None)


@router.patch("", response_model=MeOut)
async def update_me(body: ProfileUpdate, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    changes = body.model_dump(exclude_unset=True)
    if "username" in changes and changes["username"] != user.profile.username:
        taken = await session.scalar(select(UserProfile.user_id).where(
            func.lower(UserProfile.username) == changes["username"], UserProfile.user_id != user.id))
        if taken:
            raise HTTPException(status.HTTP_409_CONFLICT, "That username is taken")
    if "skills" in changes and changes["skills"] is not None:
        changes["skills"] = list(dict.fromkeys(s.strip()[:40] for s in changes["skills"] if s.strip()))
    for k, v in changes.items():
        if k in ("username", "display_name", "is_public") and v is None:
            continue
        setattr(user.profile, k, v)
    await session.commit()
    await session.refresh(user)
    return _me(user, await session.get(AdminUser, user.id) is not None)


async def _lesson_id(session: AsyncSession, key: str) -> int | None:
    track, _, slug = key.partition("/")
    return await session.scalar(select(Lesson.id).where(Lesson.track_slug == track, Lesson.slug == slug, Lesson.published))


async def _state(session: AsyncSession, user: User) -> StateOut:
    completed = (await session.execute(
        select(Lesson.track_slug, Lesson.slug).join(LessonProgress, LessonProgress.lesson_id == Lesson.id)
        .where(LessonProgress.user_id == user.id).order_by(LessonProgress.completed_at))).all()
    answers = (await session.execute(select(QuestionState.question_id, QuestionState.chosen_option)
                                     .where(QuestionState.user_id == user.id))).all()
    bookmarks = (await session.scalars(select(Bookmark.question_id).where(Bookmark.user_id == user.id)
                                       .order_by(Bookmark.created_at))).all()
    return StateOut(completed=[f"{t}/{s}" for t, s in completed], answers=dict(answers), bookmarks=list(bookmarks))


@router.get("/state", response_model=StateOut)
async def get_state(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await _state(session, user)


@router.post("/sync", response_model=StateOut)
async def sync(body: SyncIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Merge device-local progress into the account. Server state wins where both have an answer."""
    for key in body.completed:
        if (lid := await _lesson_id(session, key)) is not None:
            await session.execute(insert(LessonProgress).values(user_id=user.id, lesson_id=lid).on_conflict_do_nothing())
    if body.answers:
        rows = (await session.execute(select(Question.id, Question.correct_option, func.jsonb_array_length(Question.options))
                                      .where(Question.id.in_(list(body.answers)), Question.active))).all()
        existing = set((await session.scalars(select(QuestionState.question_id).where(QuestionState.user_id == user.id))).all())
        for qid, correct, n in rows:
            choice = body.answers[qid]
            if qid in existing or not 0 <= choice < n:
                continue
            ok = choice == correct
            session.add(QuestionAttempt(user_id=user.id, question_id=qid, chosen_option=choice, is_correct=ok, mode="import"))
            session.add(QuestionState(user_id=user.id, question_id=qid, chosen_option=choice, is_correct=ok))
    if body.bookmarks:
        valid = (await session.scalars(select(Question.id).where(Question.id.in_(body.bookmarks)))).all()
        for qid in valid:
            await session.execute(insert(Bookmark).values(user_id=user.id, question_id=qid).on_conflict_do_nothing())
    await session.commit()
    return await _state(session, user)


@router.put("/lessons/{track}/{lesson}", status_code=status.HTTP_204_NO_CONTENT)
async def complete_lesson(track: str, lesson: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    lid = await _lesson_id(session, f"{track}/{lesson}")
    if lid is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown lesson")
    await session.execute(insert(LessonProgress).values(user_id=user.id, lesson_id=lid).on_conflict_do_nothing())
    await achievements.check(session, user.id)
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete("/lessons/{track}/{lesson}", status_code=status.HTTP_204_NO_CONTENT)
async def uncomplete_lesson(track: str, lesson: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    lid = await _lesson_id(session, f"{track}/{lesson}")
    if lid is not None:
        await session.execute(delete(LessonProgress).where(LessonProgress.user_id == user.id, LessonProgress.lesson_id == lid))
        await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


async def _question(session: AsyncSession, qid: str) -> Question:
    q = await session.get(Question, qid)
    if q is None or not q.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown question")
    return q


@router.post("/answers/{qid}", response_model=AnswerOut)
async def answer(qid: str, body: AnswerIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    q = await _question(session, qid)
    if body.choice >= len(q.options):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Choice out of range")
    ok = body.choice == q.correct_option
    session.add(QuestionAttempt(user_id=user.id, question_id=qid, chosen_option=body.choice, is_correct=ok, mode=body.mode))
    await session.execute(insert(QuestionState).values(user_id=user.id, question_id=qid, chosen_option=body.choice, is_correct=ok)
                          .on_conflict_do_update(index_elements=["user_id", "question_id"],
                                                 set_={"chosen_option": body.choice, "is_correct": ok, "updated_at": func.now()}))
    await achievements.check(session, user.id)
    await session.commit()
    return AnswerOut(question_id=qid, choice=body.choice, correct=ok, correct_option=q.correct_option)


@router.delete("/answers/{qid}", status_code=status.HTTP_204_NO_CONTENT)
async def clear_answer(qid: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await session.execute(delete(QuestionState).where(QuestionState.user_id == user.id, QuestionState.question_id == qid))
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/bookmarks/{qid}", status_code=status.HTTP_204_NO_CONTENT)
async def add_bookmark(qid: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await _question(session, qid)
    await session.execute(insert(Bookmark).values(user_id=user.id, question_id=qid).on_conflict_do_nothing())
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete("/bookmarks/{qid}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_bookmark(qid: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await session.execute(delete(Bookmark).where(Bookmark.user_id == user.id, Bookmark.question_id == qid))
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/mock-interviews", response_model=MockOut, status_code=status.HTTP_201_CREATED)
async def finish_mock(body: MockIn, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    """Score a finished mock interview on the server from the submitted choices."""
    if not body.answers:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "No answers")
    rows = (await session.scalars(select(Question).where(Question.id.in_(list(body.answers)), Question.active,
                                                         Question.category_slug == body.category))).all()
    if len(rows) != len(body.answers):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Every question must exist and belong to the category")
    mock = MockInterview(user_id=user.id, category_slug=body.category, total=len(rows), correct=0,
                         duration_seconds=body.duration_seconds)
    session.add(mock)
    await session.flush()
    for q in rows:
        choice = body.answers[q.id]
        if not 0 <= choice < len(q.options):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, f"Choice out of range for {q.id}")
        ok = choice == q.correct_option
        mock.correct += ok
        session.add(QuestionAttempt(user_id=user.id, question_id=q.id, chosen_option=choice, is_correct=ok, mode="mock",
                                    mock_interview_id=mock.id))
        await session.execute(insert(QuestionState).values(user_id=user.id, question_id=q.id, chosen_option=choice, is_correct=ok)
                              .on_conflict_do_update(index_elements=["user_id", "question_id"],
                                                     set_={"chosen_option": choice, "is_correct": ok, "updated_at": func.now()}))
    await session.flush()
    await achievements.check(session, user.id)
    await session.commit()
    await session.refresh(mock)
    return MockOut(id=mock.id, total=mock.total, correct=mock.correct, finished_at=mock.finished_at)
