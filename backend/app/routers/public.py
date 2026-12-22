"""Endpoints that need no account: health and public skill profiles."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..models import Category, LessonProgress, MockInterview, Question, QuestionState, User, UserProfile
from ..schemas import CategoryStat, PublicProfileOut, PublishedQuestion

router = APIRouter(tags=["public"])


@router.get("/health")
async def health(session: AsyncSession = Depends(get_session)):
    await session.execute(text("select 1"))
    return {"status": "ok", "database": "ok"}


@router.get("/profiles/{username}", response_model=PublicProfileOut)
async def public_profile(username: str, session: AsyncSession = Depends(get_session)):
    row = (await session.execute(select(User, UserProfile).join(UserProfile)
                                 .where(func.lower(UserProfile.username) == username.lower()))).first()
    if row is None or not row.UserProfile.is_public:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile not found")
    user, p = row
    totals = dict((await session.execute(select(Question.category_slug, func.count()).where(Question.active)
                                         .group_by(Question.category_slug))).all())
    per_cat = (await session.execute(
        select(Category.slug, Category.name, func.count(QuestionState.question_id),
               func.coalesce(func.sum(case((QuestionState.is_correct, 1), else_=0)), 0))
        .join(Question, Question.category_slug == Category.slug)
        .join(QuestionState, (QuestionState.question_id == Question.id) & (QuestionState.user_id == user.id))
        .group_by(Category.slug, Category.name, Category.position).order_by(Category.position))).all()
    categories = [CategoryStat(category=s, name=n, answered=a, correct=c, total=totals.get(s, 0)) for s, n, a, c in per_cat]
    lessons = await session.scalar(select(func.count()).select_from(LessonProgress).where(LessonProgress.user_id == user.id))
    mocks = await session.scalar(select(func.count()).select_from(MockInterview).where(MockInterview.user_id == user.id))
    return PublicProfileOut(
        username=p.username, display_name=p.display_name, headline=p.headline, bio=p.bio, location=p.location,
        experience=p.experience, skills=p.skills, is_public=True, member_since=user.created_at,
        lessons_completed=lessons or 0, questions_answered=sum(c.answered for c in categories),
        questions_correct=sum(c.correct for c in categories), categories=categories, mock_interviews=mocks or 0,
    )


@router.get("/questions/published", response_model=list[PublishedQuestion])
async def published_questions(session: AsyncSession = Depends(get_session)):
    """Questions written by admins from reviewed reference items. The bundled bank ships with the site itself."""
    rows = (await session.scalars(select(Question).where(Question.source_type == "pdf", Question.active)
                                  .order_by(Question.category_slug, Question.id))).all()
    return [PublishedQuestion(id=q.id, category=q.category_slug, topic=q.topic, difficulty=q.difficulty, q=q.prompt,
                              code=q.code, options=q.options, answer=q.correct_option, why=q.explanation,
                              learn=f"{q.learn_track}/{q.learn_lesson}" if q.learn_track else None) for q in rows]
