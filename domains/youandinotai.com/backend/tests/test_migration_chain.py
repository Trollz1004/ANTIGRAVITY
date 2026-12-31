"""Tests that the Alembic chain builds the schema described by the models."""

from __future__ import annotations

import asyncio
import os
import re
import subprocess
import sys
import uuid
from pathlib import Path

import pytest
import sqlalchemy as sa
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool
from sqlalchemy.schema import CreateTable

from app import models
from app.config import get_settings

APP_ROOT = Path(__file__).resolve().parent.parent

# Any Postgres server whose user may create databases. The test makes its own
# database there and removes it afterwards.
POSTGRES_URL = os.environ.get("MIGRATION_TEST_DATABASE_URL", "")

_ADD_COLUMN_RE = re.compile(
    r"ALTER TABLE (?:IF EXISTS )?(\w+)\s+ADD COLUMN (?:IF NOT EXISTS )?(\w+)"
)
_CREATE_TABLE_RE = re.compile(r"CREATE TABLE IF NOT EXISTS (\w+) \((.*)\)", re.DOTALL)


class RecordedSchema:
    """Stands in for ``op`` and the inspector, keeping table columns in memory."""

    def __init__(self):
        self.tables: dict[str, set[str]] = {}

    # Operations used by the revisions
    def f(self, name):
        return name

    def get_bind(self):
        return sa.create_mock_engine("postgresql+asyncpg://", self._run_ddl)

    def _run_ddl(self, statement, *args, **kwargs):
        if isinstance(statement, CreateTable):
            self.create_table(statement.element.name, *statement.element.columns)

    def create_table(self, name, *items):
        assert name not in self.tables, f"{name} is created twice"
        self.tables[name] = {i.name for i in items if isinstance(i, sa.Column)}

    def add_column(self, table, column):
        assert table in self.tables, f"{table} does not exist yet"
        assert column.name not in self.tables[table]
        self.tables[table].add(column.name)

    def create_index(self, name, table, columns, unique=False):
        assert table in self.tables, f"{table} does not exist yet"
        assert set(columns) <= self.tables[table], name

    def execute(self, statement):
        sql = str(statement)
        added = _ADD_COLUMN_RE.search(sql)
        if added:
            table, column = added.groups()
            assert table in self.tables, f"{table} does not exist yet"
            self.tables[table].add(column)
        created = _CREATE_TABLE_RE.search(sql)
        if created:
            table, body = created.groups()
            lines = [line.split() for line in body.splitlines() if line.strip()]
            self.tables.setdefault(table, {words[0] for words in lines})

    # Inspector calls used by the revisions
    def get_table_names(self):
        return list(self.tables)

    def get_columns(self, table):
        return [{"name": name} for name in self.tables[table]]

    def get_indexes(self, table):
        return []


def _model_columns() -> dict[str, set[str]]:
    return {
        item.__table__.name: {column.name for column in item.__table__.columns}
        for item in vars(models).values()
        if isinstance(item, type) and hasattr(item, "__table__")
    }


def _pending(script, target, current=()):
    """The revisions ``alembic upgrade`` would run, in order."""
    revisions = script.iterate_revisions(target, current, implicit_base=True)
    return list(reversed(list(revisions)))


def _walk(script, target) -> dict[str, set[str]]:
    schema = RecordedSchema()
    for revision in _pending(script, target):
        revision.module.op = schema
        revision.module.inspect = lambda _bind: schema
        revision.module.upgrade()
    return schema.tables


@pytest.fixture
def script():
    config = Config()
    config.set_main_option("script_location", str(APP_ROOT / "alembic"))
    return ScriptDirectory.from_config(config)


# ---------------------------------------------------------------------------
# Tests: without a server
# ---------------------------------------------------------------------------


def test_every_revision_file_is_in_the_chain(script):
    files = list((APP_ROOT / "alembic" / "versions").glob("[!_]*.py"))
    assert len(list(script.walk_revisions())) == len(files)


def test_every_revision_builds_from_an_empty_database(script):
    for revision in list(script.walk_revisions()):
        _walk(script, revision.revision)


def test_chain_ends_with_the_model_columns(script):
    assert _walk(script, "head") == _model_columns()


def test_database_at_the_safety_cases_revision_has_nothing_to_run(script):
    pending = _pending(script, "head", ("a7c4e1d2b9f0",))
    # Revisions written after a7c4e1d2b9f0 go in this list.
    assert [revision.revision for revision in pending] == []


# ---------------------------------------------------------------------------
# Tests: with a Postgres server
# ---------------------------------------------------------------------------


async def _execute(url, statement):
    engine = create_async_engine(url, isolation_level="AUTOCOMMIT", poolclass=NullPool)
    async with engine.connect() as connection:
        await connection.execute(sa.text(statement))
    await engine.dispose()


def _read_columns(connection) -> dict[str, set[str]]:
    inspector = sa.inspect(connection)
    return {
        table: {column["name"] for column in inspector.get_columns(table)}
        for table in inspector.get_table_names()
        if table != "alembic_version"
    }


async def _database_columns(url) -> dict[str, set[str]]:
    engine = create_async_engine(url, poolclass=NullPool)
    async with engine.connect() as connection:
        columns = await connection.run_sync(_read_columns)
    await engine.dispose()
    return columns


def _upgrade(url) -> str:
    """Run ``alembic upgrade head`` against ``url`` and return its log."""
    address = url.render_as_string(hide_password=False)
    result = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=APP_ROOT,
        env={
            **os.environ,
            # Both are set so that no other configured database is used.
            "DATABASE_URL": address,
            "SUPABASE_DB_URL": address,
            "JWT_SECRET": get_settings().jwt_secret,
        },
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    return result.stderr


@pytest.mark.skipif(not POSTGRES_URL, reason="MIGRATION_TEST_DATABASE_URL is not set")
def test_postgres_upgrade_matches_the_models():
    server = make_url(POSTGRES_URL).set(drivername="postgresql+asyncpg")
    name = f"migration_test_{uuid.uuid4().hex[:12]}"
    url = server.set(database=name)

    asyncio.run(_execute(server, f"CREATE DATABASE {name}"))
    try:
        assert "Running upgrade" in _upgrade(url)
        assert asyncio.run(_database_columns(url)) == _model_columns()
        # A second run finds the database at the head and leaves it alone.
        assert "Running upgrade" not in _upgrade(url)
    finally:
        asyncio.run(_execute(server, f"DROP DATABASE {name}"))
