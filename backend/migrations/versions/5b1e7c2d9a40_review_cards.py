"""smart revision: review cards

Revision ID: 5b1e7c2d9a40
Revises: 857b87fffa0d
Create Date: 2026-12-22 18:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '5b1e7c2d9a40'
down_revision: Union[str, Sequence[str], None] = '857b87fffa0d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "review_cards",
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("question_id", sa.String(160), sa.ForeignKey("questions.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("box", sa.SmallInteger(), nullable=False),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("reviews", sa.Integer(), nullable=False),
        sa.Column("lapses", sa.Integer(), nullable=False),
        sa.Column("last_reviewed_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("box between 0 and 6", name="ck_review_cards_box"),
    )
    op.create_index("ix_review_cards_user_due", "review_cards", ["user_id", "due_at"])
    op.drop_constraint("ck_question_attempts_mode", "question_attempts", type_="check")
    op.create_check_constraint("ck_question_attempts_mode", "question_attempts",
                               "mode in ('practice', 'quick', 'mock', 'single', 'import', 'review')")


def downgrade() -> None:
    op.execute("delete from question_attempts where mode = 'review'")
    op.drop_constraint("ck_question_attempts_mode", "question_attempts", type_="check")
    op.create_check_constraint("ck_question_attempts_mode", "question_attempts",
                               "mode in ('practice', 'quick', 'mock', 'single', 'import')")
    op.drop_index("ix_review_cards_user_due", table_name="review_cards")
    op.drop_table("review_cards")
