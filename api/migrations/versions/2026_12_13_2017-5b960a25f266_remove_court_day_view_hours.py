"""Quitar el horario de 15:00 a 02:00 de la cancha: se trabaja a cualquier hora (ADR-18).

Revision ID: 5b960a25f266
Revises: 6622c7e7a89b
Create Date: 2026-12-13 20:17:47.715681

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "5b960a25f266"
down_revision: str | Sequence[str] | None = "6622c7e7a89b"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.drop_column("courts", "day_view_start")
    op.drop_column("courts", "day_view_end")


def downgrade() -> None:
    op.add_column(
        "courts",
        sa.Column("day_view_start", sa.Time(), server_default=sa.text("'15:00'"), nullable=False),
    )
    op.add_column(
        "courts",
        sa.Column("day_view_end", sa.Time(), server_default=sa.text("'02:00'"), nullable=False),
    )
