"""add safety cases table

Revision ID: a7c4e1d2b9f0
Revises: c8e9f0a1b2d3
Create Date: 2026-12-29

Startup also creates this table from the models, so an existing one is kept.
"""

from typing import Sequence, Union

import sqlalchemy as sa
from sqlalchemy import inspect

from alembic import op

revision: str = "a7c4e1d2b9f0"
down_revision: Union[str, Sequence[str], None] = "c8e9f0a1b2d3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLE = "safety_cases"


def upgrade() -> None:
    if TABLE in inspect(op.get_bind()).get_table_names():
        return
    when = sa.DateTime(timezone=True)
    op.create_table(
        TABLE,
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("number", sa.String(length=32), nullable=False),
        sa.Column("kind", sa.String(length=32), nullable=False),
        sa.Column("category", sa.String(length=32), nullable=False),
        sa.Column("status", sa.String(length=16), nullable=False),
        sa.Column("outcome", sa.String(length=32), nullable=True),
        sa.Column("subject_user_id", sa.UUID(), nullable=True),
        sa.Column("contact", sa.String(length=255), nullable=True),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.Column("snapshot", sa.JSON(), nullable=False),
        sa.Column("actions", sa.JSON(), nullable=False),
        sa.Column("account_hidden", sa.Boolean(), nullable=False),
        sa.Column("ncmec_report_number", sa.String(length=64), nullable=True),
        sa.Column("hold_until", when, nullable=True),
        sa.Column("created_at", when, nullable=False),
        sa.Column("due_at", when, nullable=True),
        sa.Column("alerted_at", when, nullable=True),
        sa.Column("reminded_at", when, nullable=True),
        sa.Column("closed_at", when, nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("number"),
    )
    op.create_index("ix_safety_cases_subject_user_id", TABLE, ["subject_user_id"])


def downgrade() -> None:
    # Safety records are kept on purpose: rolling the code back must not drop them.
    pass
