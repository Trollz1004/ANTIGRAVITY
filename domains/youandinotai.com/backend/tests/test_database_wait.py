"""A save waits its turn when another one is still being written."""

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from app.database import engine_options


@pytest.mark.asyncio
async def test_a_file_database_waits_longer_than_the_slowest_outside_call(tmp_path):
    url = f"sqlite+aiosqlite:///{tmp_path / 'wait.db'}"
    engine = create_async_engine(url, **engine_options(url))
    try:
        async with engine.connect() as connection:
            wait_ms = await connection.scalar(text("PRAGMA busy_timeout"))
    finally:
        await engine.dispose()

    # A payment notice may ask Square (10 seconds) and send a mail (30 seconds).
    assert wait_ms > 40_000


def test_a_server_database_keeps_its_pool_settings():
    options = engine_options("postgresql+asyncpg://db.invalid/app")

    assert set(options) == {"pool_size", "max_overflow", "pool_timeout", "pool_recycle"}
