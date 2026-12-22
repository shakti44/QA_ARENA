from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

Experience = Literal["0-2", "3-5", "6-9", "10+"]
AnswerMode = Literal["practice", "quick", "mock", "single"]  # "review" attempts come only from /me/revision


class ProfileOut(BaseModel):
    username: str
    display_name: str
    headline: str | None = None
    bio: str | None = None
    location: str | None = None
    experience: Experience | None = None
    skills: list[str] = []
    is_public: bool = True


class MeOut(ProfileOut):
    email: str | None = None
    plan: str
    is_admin: bool = False


class ProfileUpdate(BaseModel):
    username: str | None = Field(default=None, pattern=r"^[a-z0-9_]{3,30}$")
    display_name: str | None = Field(default=None, min_length=1, max_length=80)
    headline: str | None = Field(default=None, max_length=120)
    bio: str | None = Field(default=None, max_length=2000)
    location: str | None = Field(default=None, max_length=80)
    experience: Experience | None = None
    skills: list[str] | None = Field(default=None, max_length=30)
    is_public: bool | None = None


class AnswerIn(BaseModel):
    choice: int = Field(ge=0, le=9)
    mode: AnswerMode = "practice"


class AnswerOut(BaseModel):
    question_id: str
    choice: int
    correct: bool
    correct_option: int


class MockIn(BaseModel):
    category: str
    answers: dict[str, int] = Field(max_length=50)
    duration_seconds: int = Field(ge=0, le=4 * 3600)


class MockOut(BaseModel):
    id: int
    total: int
    correct: int
    finished_at: datetime


class SyncIn(BaseModel):
    """One-time import of what a learner did before signing in (device-local progress)."""
    completed: list[str] = Field(default=[], max_length=1000)  # "track/lesson"
    answers: dict[str, int] = Field(default={}, max_length=5000)
    bookmarks: list[str] = Field(default=[], max_length=5000)


class StateOut(BaseModel):
    completed: list[str]
    answers: dict[str, int]
    bookmarks: list[str]


class CategoryStat(BaseModel):
    category: str
    name: str
    answered: int
    correct: int
    total: int


class PublicProfileOut(ProfileOut):
    member_since: datetime
    lessons_completed: int
    questions_answered: int
    questions_correct: int
    categories: list[CategoryStat]
    mock_interviews: int


class PublishedQuestion(BaseModel):
    """Same shape as the frontend's Mcq type."""
    id: str
    category: str
    topic: str
    difficulty: str
    q: str
    code: str | None = None
    options: list[str]
    answer: int
    why: str
    learn: str | None = None
