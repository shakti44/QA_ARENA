"""Database tables for Phase 3: identity, profiles, content catalogue and learner activity.

Content (tracks, lessons, practice categories, questions) is seeded from the frontend's typed content
(`app/content/content.json`, produced by `frontend/scripts/export-content.mjs`), so both sides share ids.
"""
from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, SmallInteger, String, Text,
    ForeignKeyConstraint, UniqueConstraint, func,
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
        CheckConstraint("mode in ('practice', 'quick', 'mock', 'single', 'import', 'review')", name="ck_question_attempts_mode"),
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


class ReviewCard(Base):
    """Smart revision: when a question is next due for this learner, and how well they know it (see app/revision.py)."""
    __tablename__ = "review_cards"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    question_id: Mapped[str] = mapped_column(ForeignKey("questions.id", ondelete="CASCADE"), primary_key=True)
    box: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0)
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    reviews: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    lapses: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = created_at()

    __table_args__ = (
        CheckConstraint("box between 0 and 6", name="ck_review_cards_box"),
        Index("ix_review_cards_user_due", "user_id", "due_at"),
    )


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


# ───────────── Phase 5: coding challenges and manual testing missions ─────────────
# Definitions live in app/challenges and app/missions (server-side, so hidden tests and rubrics never ship
# to the browser) and are upserted by `python -m app.seed`.

class Challenge(Base):
    __tablename__ = "challenges"

    slug: Mapped[str] = mapped_column(String(80), primary_key=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(40), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    kind: Mapped[str] = mapped_column(String(20), nullable=False)  # function | pytest | reference
    languages: Mapped[list[str]] = mapped_column(ARRAY(String(20)), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    statement: Mapped[str] = mapped_column(Text, nullable=False)
    starter: Mapped[dict] = mapped_column(JSONB, nullable=False)  # {language: code}
    spec: Mapped[dict] = mapped_column(JSONB, server_default="{}", nullable=False)  # function signature etc.
    executable: Mapped[bool] = mapped_column(Boolean, nullable=False)
    not_executable_reason: Mapped[str | None] = mapped_column(Text)
    reference_solution: Mapped[dict | None] = mapped_column(JSONB)  # shown only for non-executable challenges
    xp: Mapped[int] = mapped_column(Integer, nullable=False)
    plan: Mapped[str] = mapped_column(String(20), server_default="free", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    source_type: Mapped[str] = mapped_column(String(20), server_default="original", nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)
    # builtin: defined in app/challenges and upserted by the seed; custom: written by an admin in the admin panel
    origin: Mapped[str] = mapped_column(String(20), server_default="builtin", nullable=False)
    author_solution: Mapped[dict | None] = mapped_column(JSONB)  # custom challenges: the admin's reference solutions (admin only)
    created_by: Mapped[UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    __table_args__ = (
        CheckConstraint("kind in ('function', 'pytest', 'reference')", name="ck_challenges_kind"),
        CheckConstraint("origin in ('builtin', 'custom')", name="ck_challenges_origin"),
        CheckConstraint("difficulty in ('Beginner', 'Intermediate', 'Advanced', 'Expert')", name="ck_challenges_difficulty"),
        CheckConstraint("plan in ('free', 'premium', 'business')", name="ck_challenges_plan"),
        Index("ix_challenges_category", "category", "sort_order"),
    )


class ChallengeTestCase(Base):
    """A case is either input/expected (function challenges) or a module version (pytest challenges:
    `reference` must pass the learner's tests, each `mutant` must fail them). Hidden cases never leave the server."""
    __tablename__ = "challenge_test_cases"

    id: Mapped[int] = mapped_column(primary_key=True)
    challenge_slug: Mapped[str] = mapped_column(ForeignKey("challenges.slug", ondelete="CASCADE"), nullable=False)
    ordinal: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    kind: Mapped[str] = mapped_column(String(20), nullable=False)  # io | reference | mutant
    hidden: Mapped[bool] = mapped_column(Boolean, nullable=False)
    input: Mapped[list | None] = mapped_column(JSONB)
    expected: Mapped[object | None] = mapped_column(JSONB)
    code: Mapped[str | None] = mapped_column(Text)
    note: Mapped[str | None] = mapped_column(Text)  # what the case checks; shown once passed (hidden) or always (visible)

    __table_args__ = (
        UniqueConstraint("challenge_slug", "ordinal", name="uq_challenge_test_cases_ordinal"),
        CheckConstraint("kind in ('io', 'reference', 'mutant')", name="ck_challenge_test_cases_kind"),
    )


class Submission(Base):
    __tablename__ = "submissions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    challenge_slug: Mapped[str] = mapped_column(ForeignKey("challenges.slug", ondelete="CASCADE"), nullable=False)
    language: Mapped[str] = mapped_column(String(20), nullable=False)
    mode: Mapped[str] = mapped_column(String(10), nullable=False)  # run | submit
    code: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False)  # passed | failed | error | compile_error | timeout | unavailable
    passed: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    total: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    xp_awarded: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    duration_ms: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = created_at()

    results: Mapped[list["ExecutionResult"]] = relationship(order_by="ExecutionResult.ordinal", lazy="selectin",
                                                            cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("mode in ('run', 'submit')", name="ck_submissions_mode"),
        CheckConstraint("score between 0 and 100", name="ck_submissions_score"),
        Index("ix_submissions_user_challenge", "user_id", "challenge_slug", "created_at"),
        Index("ix_submissions_created", "created_at"),
    )


class ExecutionResult(Base):
    __tablename__ = "execution_results"

    id: Mapped[int] = mapped_column(primary_key=True)
    submission_id: Mapped[int] = mapped_column(ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False)
    test_case_id: Mapped[int | None] = mapped_column(ForeignKey("challenge_test_cases.id", ondelete="SET NULL"))
    ordinal: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    hidden: Mapped[bool] = mapped_column(Boolean, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False)
    actual: Mapped[object | None] = mapped_column(JSONB)  # kept for visible cases only
    output: Mapped[str | None] = mapped_column(Text)  # stdout/stderr, visible cases only


class Mission(Base):
    __tablename__ = "missions"

    slug: Mapped[str] = mapped_column(String(80), primary_key=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    technique: Mapped[str] = mapped_column(String(60), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    brief: Mapped[str] = mapped_column(Text, nullable=False)
    requirements: Mapped[list[str]] = mapped_column(ARRAY(Text), nullable=False)
    app: Mapped[str] = mapped_column(String(40), nullable=False)  # which practice app the page embeds
    rubric: Mapped[dict] = mapped_column(JSONB, nullable=False)  # server-only: planted bugs, coverage checks
    xp: Mapped[int] = mapped_column(Integer, nullable=False)
    plan: Mapped[str] = mapped_column(String(20), server_default="free", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)


class ManualTestSubmission(Base):
    __tablename__ = "manual_test_submissions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mission_slug: Mapped[str] = mapped_column(ForeignKey("missions.slug", ondelete="CASCADE"), nullable=False)
    test_cases: Mapped[list] = mapped_column(JSONB, nullable=False)
    score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    breakdown: Mapped[dict] = mapped_column(JSONB, nullable=False)
    xp_awarded: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    created_at: Mapped[datetime] = created_at()

    bug_reports: Mapped[list["BugReport"]] = relationship(order_by="BugReport.id", lazy="selectin", cascade="all, delete-orphan")

    __table_args__ = (Index("ix_manual_test_submissions_user", "user_id", "mission_slug", "created_at"),)


class BugReport(Base):
    __tablename__ = "bug_reports"

    id: Mapped[int] = mapped_column(primary_key=True)
    submission_id: Mapped[int] = mapped_column(ForeignKey("manual_test_submissions.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    steps: Mapped[str] = mapped_column(Text, nullable=False)
    expected: Mapped[str] = mapped_column(Text, nullable=False)
    actual: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)
    priority: Mapped[str] = mapped_column(String(20), nullable=False)
    matched_bug: Mapped[str | None] = mapped_column(String(60))  # key of the planted bug it found
    area: Mapped[str | None] = mapped_column(String(60))  # page of the sample app the report is about
    category: Mapped[str | None] = mapped_column(String(30))  # Functional | Validation | Calculation | Content | Security
    quality: Mapped[int | None] = mapped_column(SmallInteger)  # 0-100 rubric score when matched

    __table_args__ = (
        CheckConstraint("severity in ('Critical', 'High', 'Medium', 'Low')", name="ck_bug_reports_severity"),
        CheckConstraint("priority in ('P1', 'P2', 'P3', 'P4')", name="ck_bug_reports_priority"),
    )


class Completion(Base):
    """Best result per learner per challenge or mission. XP is granted only for improving on it,
    so resubmitting the same answer earns nothing. Leaderboards (Phase 6) read from here."""
    __tablename__ = "completions"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    kind: Mapped[str] = mapped_column(String(20), primary_key=True)  # challenge | mission | lab_task
    slug: Mapped[str] = mapped_column(String(80), primary_key=True)
    best_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))  # first time at 100
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        CheckConstraint("kind in ('challenge', 'mission', 'lab_task')", name="ck_completions_kind"),
        Index("ix_completions_updated", "updated_at"),
    )


# ───────────── Phase 6: XP ledger, daily challenges, achievements ─────────────

class XpEvent(Base):
    """Append-only ledger: one row per XP grant. Totals, weekly/monthly and per-category leaderboards are sums
    over it. Rows are written only by the server, at the moment the scored work earns XP."""
    __tablename__ = "xp_events"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    source: Mapped[str] = mapped_column(String(20), nullable=False)  # challenge | mission | lab_task | daily
    slug: Mapped[str] = mapped_column(String(80), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False)  # leaderboard category, see app/scoring.py
    created_at: Mapped[datetime] = created_at()

    __table_args__ = (
        CheckConstraint("amount > 0", name="ck_xp_events_amount"),
        CheckConstraint("source in ('challenge', 'mission', 'lab_task', 'daily')", name="ck_xp_events_source"),
        Index("ix_xp_events_created", "created_at"),
        Index("ix_xp_events_user", "user_id", "created_at"),
        # one daily bonus per learner per day (slug is the date)
        Index("uq_xp_events_daily", "user_id", "slug", unique=True, postgresql_where="source = 'daily'"),
    )


class Achievement(Base):
    """Badge definitions, upserted from app/achievements.py by the seed."""
    __tablename__ = "achievements"

    slug: Mapped[str] = mapped_column(String(60), primary_key=True)
    title: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    icon: Mapped[str] = mapped_column(String(30), nullable=False)
    tier: Mapped[str] = mapped_column(String(10), nullable=False)  # bronze | silver | gold
    sort_order: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)

    __table_args__ = (CheckConstraint("tier in ('bronze', 'silver', 'gold')", name="ck_achievements_tier"),)


class UserAchievement(Base):
    __tablename__ = "user_achievements"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    achievement_slug: Mapped[str] = mapped_column(ForeignKey("achievements.slug", ondelete="CASCADE"), primary_key=True)
    earned_at: Mapped[datetime] = created_at()


# ───────────── Weekly contests ─────────────

class Contest(Base):
    """One week's contest: a fixed set of problems (stored, so later changes to the pools don't alter it)."""
    __tablename__ = "contests"

    slug: Mapped[str] = mapped_column(String(20), primary_key=True)  # e.g. 2026-w52
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    items: Mapped[list[dict]] = mapped_column(JSONB, nullable=False)  # [{key, title, kind, difficulty, points, href}]
    created_at: Mapped[datetime] = created_at()


class ContestEntry(Base):
    """A learner's run at a contest: their personal timer and running total."""
    __tablename__ = "contest_entries"

    contest_slug: Mapped[str] = mapped_column(ForeignKey("contests.slug", ondelete="CASCADE"), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    points: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_improved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    __table_args__ = (Index("ix_contest_entries_board", "contest_slug", "points"),)


class ContestScore(Base):
    """Best score on one contest problem, from submissions made inside the learner's window."""
    __tablename__ = "contest_scores"

    contest_slug: Mapped[str] = mapped_column(String(20), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(primary_key=True)
    item_key: Mapped[str] = mapped_column(String(120), primary_key=True)
    best_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    points: Mapped[int] = mapped_column(Integer, nullable=False)
    scored_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    __table_args__ = (
        ForeignKeyConstraint(["contest_slug", "user_id"], ["contest_entries.contest_slug", "contest_entries.user_id"], ondelete="CASCADE"),
    )


# ───────────── Skill certificates ─────────────

class CertificateAttempt(Base):
    """One timed final assessment for a track. Questions are fixed when it starts; answers are scored on submit."""
    __tablename__ = "certificate_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    track_slug: Mapped[str] = mapped_column(ForeignKey("tracks.slug"), nullable=False)
    question_ids: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    deadline: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    answers: Mapped[dict | None] = mapped_column(JSONB)
    correct: Mapped[int | None] = mapped_column(Integer)
    score: Mapped[int | None] = mapped_column(SmallInteger)
    passed: Mapped[bool | None] = mapped_column(Boolean)

    __table_args__ = (Index("ix_certificate_attempts_user_track", "user_id", "track_slug", "started_at"),)


class Certificate(Base):
    """A passed assessment for a completed track. `code` is the public, unguessable id in the certificate's URL."""
    __tablename__ = "certificates"

    code: Mapped[str] = mapped_column(String(16), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    track_slug: Mapped[str] = mapped_column(ForeignKey("tracks.slug"), nullable=False)
    holder_name: Mapped[str] = mapped_column(String(120), nullable=False)  # the name at the time it was issued
    score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    attempt_id: Mapped[int] = mapped_column(ForeignKey("certificate_attempts.id"), nullable=False)
    issued_at: Mapped[datetime] = created_at()

    __table_args__ = (UniqueConstraint("user_id", "track_slug", name="uq_certificates_user_track"),)
