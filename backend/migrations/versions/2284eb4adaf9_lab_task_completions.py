"""lab task completions

Revision ID: 2284eb4adaf9
Revises: d653fbbbb426
Create Date: 2026-12-22 13:31:50.993818

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2284eb4adaf9'
down_revision: Union[str, Sequence[str], None] = 'd653fbbbb426'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.drop_constraint("ck_completions_kind", "completions", type_="check")
    op.create_check_constraint("ck_completions_kind", "completions", "kind in ('challenge', 'mission', 'lab_task')")


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("delete from completions where kind = 'lab_task'")
    op.drop_constraint("ck_completions_kind", "completions", type_="check")
    op.create_check_constraint("ck_completions_kind", "completions", "kind in ('challenge', 'mission')")
