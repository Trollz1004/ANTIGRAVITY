"""add checkout_sessions table

Revision ID: f1a2b3c4d5e6
Revises: e5f6a7b8c9d0
Create Date: 2026-12-05 05:00:00.000000

One row per Square payment link. A member holds at most one open checkout
per flow (``uq_checkout_sessions_one_open_per_flow``), and every retry sends
Square the stored idempotency key and request body, so a second click, a
double submit or a reload gets the same payment link back.

The API also creates this table at startup through
``reconcile_legacy_schema`` (``Base.metadata.create_all``), so this revision
only matters for databases managed with Alembic.
"""

from typing import Sequence, Union

import sqlalchemy as sa
from sqlalchemy import inspect

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "f1a2b3c4d5e6"
down_revision: Union[str, None] = "e5f6a7b8c9d0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLE = "checkout_sessions"


def upgrade() -> None:
    bind = op.get_bind()
    if TABLE in inspect(bind).get_table_names():
        return

    op.create_table(
        TABLE,
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=False),
        sa.Column("flow", sa.String(length=32), nullable=False),
        sa.Column("client_key", sa.String(length=64), nullable=True),
        sa.Column("square_idempotency_key", sa.String(length=64), nullable=False),
        sa.Column("status", sa.String(length=16), nullable=False),
        sa.Column("open_slot", sa.String(length=8), nullable=True),
        sa.Column("verification_event_id", sa.UUID(), nullable=True),
        sa.Column("request_body", sa.JSON(), nullable=True),
        sa.Column("amount_cents", sa.Integer(), nullable=False),
        sa.Column("square_payment_link_id", sa.String(length=255), nullable=True),
        sa.Column("square_order_id", sa.String(length=255), nullable=True),
        sa.Column("checkout_url", sa.String(length=1024), nullable=True),
        sa.Column("square_payment_id", sa.String(length=255), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("square_idempotency_key"),
        sa.UniqueConstraint(
            "user_id",
            "flow",
            "open_slot",
            name="uq_checkout_sessions_one_open_per_flow",
        ),
    )
    op.create_index("ix_checkout_sessions_user_id", TABLE, ["user_id"], unique=False)
    op.create_index(
        "ix_checkout_sessions_square_order_id",
        TABLE,
        ["square_order_id"],
        unique=False,
    )


def downgrade() -> None:
    bind = op.get_bind()
    if TABLE not in inspect(bind).get_table_names():
        return
    op.drop_index("ix_checkout_sessions_square_order_id", table_name=TABLE)
    op.drop_index("ix_checkout_sessions_user_id", table_name=TABLE)
    op.drop_table(TABLE)
