"""Scheduled account removal: only counts until it is switched on, then one by one."""

from __future__ import annotations

import json
import logging
import uuid
from datetime import date, datetime, timedelta, timezone

import pytest
from sqlalchemy import event, select, text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app import scheduler as scheduler_mod
from app.config import Settings, get_settings
from app.database import Base
from app.models import DataPrivacyLog, RevenueAllocation, User


@pytest.fixture
async def due(tmp_path, monkeypatch):
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'due.db'}")

    @event.listens_for(engine.sync_engine, "connect")
    def _foreign_keys_on(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    now = datetime.now(timezone.utc)
    ids = []
    async with factory() as session:
        for number in range(4):
            user = User(
                id=uuid.uuid4(),
                email=f"due{number}@youandinotai-test.com",
                password_hash="not-a-real-hash",
                display_name="Fake Member",
                date_of_birth=date(1990, 1, 1),
                created_at=now,
                updated_at=now,
            )
            session.add(user)
            ids.append(user.id)
        await session.flush()
        for number in range(3):
            session.add(
                DataPrivacyLog(
                    user_id=ids[number],
                    action="delete_requested",
                    status="pending",
                    scheduled_for=now + timedelta(days=-1 if number < 2 else 5),
                )
            )
        session.add(
            RevenueAllocation(
                user_id=ids[1],
                source_event_id="evt-kept",
                square_payment_id="FAKEKEPT",
                payment_tier="12_month",
                gross_amount_cents=9999,
                reserve_amount_cents=0,
                operating_amount_cents=9999,
            )
        )
        await session.commit()
        await session.execute(
            text(
                "CREATE TRIGGER stuck BEFORE DELETE ON users WHEN OLD.email = "
                "'due0@youandinotai-test.com' BEGIN SELECT RAISE(ABORT, 'stuck'); END"
            )
        )
        await session.commit()
    monkeypatch.setattr(scheduler_mod, "SessionLocal", factory)
    yield factory, ids
    await engine.dispose()


async def _left(factory):
    async with factory() as session:
        users = set((await session.scalars(select(User.id))).all())
        waiting = set(
            (
                await session.scalars(
                    select(DataPrivacyLog.user_id).where(
                        DataPrivacyLog.status == "pending"
                    )
                )
            ).all()
        )
        ledger = await session.scalar(select(RevenueAllocation))
    return users, waiting, ledger


def test_removal_ships_switched_off():
    assert Settings.model_fields["account_removal_enabled"].default is False


async def test_switched_off_it_only_says_how_many(due, caplog):
    factory, ids = due
    with caplog.at_level(logging.WARNING, logger=scheduler_mod.logger.name):
        await scheduler_mod.purge_deleted_accounts()
    users, waiting, _ = await _left(factory)
    assert users == set(ids)
    assert waiting == set(ids[:3])
    assert "2 account(s) would be removed" in caplog.text
    assert "@" not in caplog.text


async def test_the_count_leaves_out_operator_accounts(due, caplog, monkeypatch):
    factory, ids = due
    async with factory() as session:
        email = (await session.get(User, ids[1])).email
    monkeypatch.setattr(get_settings(), "support_operator_emails", email)
    with caplog.at_level(logging.WARNING, logger=scheduler_mod.logger.name):
        await scheduler_mod.purge_deleted_accounts()
    assert "1 account(s) would be removed" in caplog.text


async def test_switched_on_due_accounts_are_removed_one_by_one(due, monkeypatch):
    factory, ids = due
    monkeypatch.setattr(get_settings(), "account_removal_enabled", True)
    await scheduler_mod.purge_deleted_accounts()
    users, waiting, ledger = await _left(factory)
    assert users == {ids[0], ids[2], ids[3]}, "only the account that is due is gone"
    assert waiting == {ids[0], ids[2]}, "the one that failed is tried again"
    assert ledger is not None and ledger.user_id is None


async def test_a_done_removal_leaves_a_record_without_personal_details(
    due, monkeypatch, tmp_path
):
    factory, ids = due
    log_file = tmp_path / "logs" / "api.log"
    log_file.parent.mkdir()
    exports = tmp_path / "exports"
    exports.mkdir()
    for user_id in ids:
        (exports / f"export_{user_id}_{uuid.uuid4()}.json").write_text("{}")
    monkeypatch.setattr(scheduler_mod, "EXPORTS_DIR", str(exports))
    monkeypatch.setattr(scheduler_mod, "resolve_log_file", lambda: str(log_file))
    monkeypatch.setattr(get_settings(), "account_removal_enabled", True)
    async with factory() as session:
        request_id = await session.scalar(
            select(DataPrivacyLog.id).where(DataPrivacyLog.user_id == ids[1])
        )

    await scheduler_mod.purge_deleted_accounts()

    lines = (log_file.parent / "account-removals.jsonl").read_text().splitlines()
    assert len(lines) == 1, "only the removal that went through is recorded"
    record = json.loads(lines[0])
    assert record.keys() == {"request", "asked_on", "removed_at"}
    assert record["request"] == str(request_id)
    assert str(ids[1]) not in lines[0]
    assert not list(exports.glob(f"export_{ids[1]}_*")), "their export goes too"
    assert len(list(exports.iterdir())) == 3


async def test_an_export_that_cannot_be_removed_keeps_the_request_waiting(
    due, monkeypatch, tmp_path
):
    factory, ids = due
    (tmp_path / f"export_{ids[1]}_{uuid.uuid4()}.json").write_text("{}")
    monkeypatch.setattr(scheduler_mod, "EXPORTS_DIR", str(tmp_path))
    monkeypatch.setattr(get_settings(), "account_removal_enabled", True)

    def busy(_path):
        raise PermissionError("file in use")

    with monkeypatch.context() as held:
        held.setattr(scheduler_mod.os, "remove", busy)
        await scheduler_mod.purge_deleted_accounts()
    users, waiting, _ledger = await _left(factory)
    assert ids[1] in users and ids[1] in waiting

    await scheduler_mod.purge_deleted_accounts()
    users, waiting, _ledger = await _left(factory)
    assert ids[1] not in users
    assert not list(tmp_path.glob(f"export_{ids[1]}_*"))
