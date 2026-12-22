"""Database tables for Phase 3: identity, profiles, content catalogue and learner activity.

Content (tracks, lessons, practice categories, questions) is seeded from the frontend's typed content
(`app/content/content.json`, produced by `frontend/scripts/export-content.mjs`), so both sides share ids.
"""
from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, SmallInteger, String, Text,
    UniqueConstraint, func,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


def created_at() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


# ───────────── Identity ─────────────

class User(Base):
    """Mirror of a Supabase Auth user. `id` is the token's `sub`; passwords never reach this database."""
    __tablename__ = "users"

    id: Mapped[UUID] = mapped_column(primary_key=True)
    email: Mapped[str | None] = mapped_column(String(320))
    created_at: Mapped[datetime] = created_at()
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    # Monetisation-ready: every account starts on the free plan; no payments in milestone 1.
    plan: Mapped[str] = mapped_column(String(20), server_default="free", nullable=False)

    profile: Mapped["UserProfile"] = relationship(back_populates="user", uselist=False, lazy="joined")

    __table_args__ = (CheckConstraint("plan in ('free', 'premium', 'business')", name="ck_users_plan"),)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    username: Mapped[str] = mapped_column(String(30), nullable=False)
    display_name: Mapped[str] = mapped_column(String(80), nullable=False)
    headline: Mapped[str | None] = mapped_column(String(120))
    bio: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(80))
    experience: Mapped[str | None] = mapped_column(String(10))
    skills: Mapped[list[str]] = mapped_column(ARRAY(String(40)), server_default="{}", nullable=False)
    is_public: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user: Mapped[User] = relationship(back_populates="profile")

    __table_args__ = (
        Index("uq_user_profiles_username_lower", func.lower(username), unique=True),
        CheckConstraint("username ~ '^[a-z0-9_]{3,30}$'", name="ck_user_profiles_username"),
        CheckConstraint("experience is null or experience in ('0-2', '3-5', '6-9', '10+')", name="ck_user_profiles_experience"),
    )


class AdminUser(Base):
    __tablename__ = "admin_users"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    role: Mapped[str] = mapped_column(String(20), server_default="reviewer", nullable=False)
    granted_at: Mapped[datetime] = created_at()

    __table_args__ = (CheckConstraint("role in ('reviewer', 'admin')", name="ck_admin_users_role"),)


# ───────────── Content catalogue ─────────────

class Track(Base):
    __tablename__ = "tracks"

    slug: Mapped[str] = mapped_column(String(60), primary_key=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    stage: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    level: Mapped[str] = mapped_column(String(20), nullable=False)
    position: Mapped[int] = mapped_column(SmallInteger, nullable=False)


class Lesson(Base):
    __tablename__ = "lessons"

    id: Mapped[int] = mapped_column(primary_key=True)
    track_slug: Mapped[str] = mapped_column(ForeignKey("tracks.slug", ondelete="CASCADE"), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    module_title: Mapped[str] = mapped_column(String(120), nullable=False)
    position: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    published: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)

    __table_args__ = (UniqueConstraint("track_slug", "slug", name="uq_lessons_track_slug"),)


class Category(Base):
    """Interview-practice category."""
    __tablename__ = "categories"

    slug: Mapped[str] = mapped_column(String(60), primary_key=True)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    blurb: Mapped[str] = mapped_column(String(200), nullable=False)
    icon: Mapped[str] = mapped_column(String(40), nullable=False)
    position: Mapped[int] = mapped_column(SmallInteger, nullable=False)


class Question(Base):
    """Multiple-choice interview question. Options are stored in the order learners see them."""
    __tablename__ = "questions"

    id: Mapped[str] = mapped_column(String(160), primary_key=True)
    category_slug: Mapped[str] = mapped_column(ForeignKey("categories.slug"), nullable=False)
    topic: Mapped[str] = mapped_column(String(120), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    code: Mapped[str | None] = mapped_column(Text)
    options: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    correct_option: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    learn_track: Mapped[str | None] = mapped_column(String(60))
    learn_lesson: Mapped[str | None] = mapped_column(String(120))
    # Provenance stays internal (never shown to learners): our own writing is "original".
    source_type: Mapped[str] = mapped_column(String(20), server_default="original", nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)

    __table_args__ = (
        CheckConstraint("correct_option >= 0", name="ck_questions_correct_option"),
        CheckConstraint("difficulty in ('Beginner', 'Intermediate', 'Advanced', 'Expert')", name="ck_questions_difficulty"),
        CheckConstraint("source_type in ('original', 'pdf')", name="ck_questions_source_type"),
        Index("ix_questions_category", "category_slug"),
    )


# ───────────── Learner activity ─────────────

class LessonProgress(Base):
    __tablename__ = "lesson_progress"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id", ondelete="CASCADE"), primary_key=True)
    completed_at: Mapped[datetime] = created_at()


class MockInterview(Base):
    __tablename__ = "mock_interviews"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category_slug: Mapped[str] = mapped_column(ForeignKey("categories.slug"), nullable=False)
    total: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    correct: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, nullable=False)
    finished_at: Mapped[datetime] = created_at()

    __table_args__ = (
        CheckConstraint("correct >= 0 and correct <= total", name="ck_mock_interviews_score"),
        Index("ix_mock_interviews_user", "user_id", "finished_at"),
    )


class QuestionAttempt(Base):
    """Append-only history of every answer, scored by the server. Feeds analytics and (Phase 6) XP."""
    __tablename__ = "question_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    question_id: Mapped[str] = mapped_column(ForeignKey("questions.id"), nullable=False)
    chosen_option: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    mode: Mapped[str] = mapped_column(String(10), nullable=False)
    mock_interview_id: Mapped[int | None] = mapped_column(ForeignKey("mock_interviews.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at()

    __table_args__ = (
        CheckConstraint("mode in ('practice', 'quick', 'mock', 'single', 'import')", name="ck_question_attempts_mode"),
        Index("ix_question_attempts_user_created", "user_id", "created_at"),
    )


class QuestionState(Base):
    """A learner's current answer per question (what the UI shows). "Try again" deletes the row; history stays."""
    __tablename__ = "question_states"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    question_id: Mapped[str] = mapped_column(ForeignKey("questions.id"), primary_key=True)
    chosen_option: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class Bookmark(Base):
    __tablename__ = "bookmarks"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    question_id: Mapped[str] = mapped_column(ForeignKey("questions.id"), primary_key=True)
    created_at: Mapped[datetime] = created_at()



# ───────────── Reference ingestion and admin review (Phase 4) ─────────────
# Extracted text is third-party material: it is shown only in the admin area and never published as-is.
# Publishing means an admin writes an original multiple-choice question from a reviewed item.

class SourceDocument(Base):
    __tablename__ = "source_documents"

    id: Mapped[int] = mapped_column(primary_key=True)
    filename: Mapped[str] = mapped_column(String(300), nullable=False)
    sha256: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    storage_path: Mapped[str] = mapped_column(Text, nullable=False)
    pages: Mapped[int | None] = mapped_column(Integer)
    pages_without_text: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    parser: Mapped[str | None] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(20), server_default="queued", nullable=False)
    error: Mapped[str | None] = mapped_column(Text)
    items_found: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    uploaded_by: Mapped[UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at()
    processed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    __table_args__ = (
        CheckConstraint("status in ('queued', 'processing', 'done', 'failed')", name="ck_source_documents_status"),
    )


class ExtractedItem(Base):
    """One question (or reference topic) found in a document, waiting for review."""
    __tablename__ = "extracted_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("source_documents.id", ondelete="CASCADE"), nullable=False)
    page: Mapped[int] = mapped_column(Integer, nullable=False)
    number: Mapped[int | None] = mapped_column(Integer)
    content_type: Mapped[str] = mapped_column(String(20), nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    answer: Mapped[str] = mapped_column(Text, nullable=False)
    fingerprint: Mapped[str] = mapped_column(String(64), nullable=False)
    category_slug: Mapped[str | None] = mapped_column(ForeignKey("categories.slug"))
    category_confidence: Mapped[float | None] = mapped_column()
    topic: Mapped[str | None] = mapped_column(String(120))
    difficulty: Mapped[str | None] = mapped_column(String(20))
    flags: Mapped[list[str]] = mapped_column(ARRAY(String(60)), server_default="{}", nullable=False)
    duplicate_of_id: Mapped[int | None] = mapped_column(ForeignKey("extracted_items.id", ondelete="SET NULL"))
    similar_question_id: Mapped[str | None] = mapped_column(ForeignKey("questions.id", ondelete="SET NULL"))
    # Review
    status: Mapped[str] = mapped_column(String(20), server_default="pending", nullable=False)
    edited_question: Mapped[str | None] = mapped_column(Text)
    edited_answer: Mapped[str | None] = mapped_column(Text)
    review_note: Mapped[str | None] = mapped_column(Text)
    reviewed_by: Mapped[UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    published_question_id: Mapped[str | None] = mapped_column(ForeignKey("questions.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at()

    __table_args__ = (
        CheckConstraint("status in ('pending', 'approved', 'rejected')", name="ck_extracted_items_status"),
        CheckConstraint("content_type in ('qa', 'qa_with_code', 'coding_problem', 'reference_topic')", name="ck_extracted_items_content_type"),
        CheckConstraint("difficulty is null or difficulty in ('Beginner', 'Intermediate', 'Advanced', 'Expert')", name="ck_extracted_items_difficulty"),
        Index("ix_extracted_items_review", "status", "category_slug"),
        Index("ix_extracted_items_fingerprint", "fingerprint"),
        Index("ix_extracted_items_document", "document_id", "page"),
    )
