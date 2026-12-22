"""Endpoints that need no account: health and public skill profiles."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..models import Category, LessonProgress, MockInterview, Question, QuestionState, User, UserProfile
from ..schemas import CategoryStat, PublicProfileOut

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
