"""add remaining model tables and columns

Revision ID: c8e9f0a1b2d3
Revises: b7d8e9f0a1c2
Create Date: 2026-12-28 09:00:00.000000

Startup also adds these through ``app.database.reconcile_legacy_schema()``, so
existing columns and tables are kept as they are.
"""

from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c8e9f0a1b2d3"
down_revision: Union[str, None] = "b7d8e9f0a1c2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Imported here so that listing the revisions needs no app settings.
    from app.allocation_compat import ENGAGEMENT_SCORE_COLUMN, MEMBER_BADGE_COLUMN
    from app.database import Base
    from app.models import RefreshToken, UserBlock, UserReport

    for table, column in (
        ("users", "google_id VARCHAR(255) UNIQUE"),
        ("users", "subscription_expires_at TIMESTAMPTZ"),
        ("users", f"{ENGAGEMENT_SCORE_COLUMN} FLOAT DEFAULT 0 NOT NULL"),
        ("users", f"{MEMBER_BADGE_COLUMN} VARCHAR(50)"),
        ("matches", "breeze_bypass_enabled BOOLEAN DEFAULT FALSE NOT NULL"),
        ("webhook_events", "event_source VARCHAR(50) DEFAULT 'square' NOT NULL"),
    ):
        op.execute(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {column}")

    Base.metadata.create_all(
        op.get_bind(),
        tables=[
            UserBlock.__table__,
            UserReport.__table__,
            RefreshToken.__table__,
        ],
    )


def downgrade() -> None:
    # Member records are kept on purpose: rolling the code back must not drop them.
    pass
