"""Tests for downloading a finished data export."""

import asyncio
import uuid
from datetime import datetime, timedelta, timezone

import pytest

from app import scheduler
from app.auth import create_access_token
from app.models import DataPrivacyLog, User


@pytest.fixture()
def exports_dir(monkeypatch, tmp_path):
    monkeypatch.setattr(scheduler, "EXPORTS_DIR", str(tmp_path))
    return tmp_path


def _make_user(email: str) -> User:
    return User(
        id=uuid.uuid4(),
        email=email,
        password_hash="hashed",
        display_name="Export User",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )


def _make_ready_log(user: User) -> DataPrivacyLog:
    now = datetime.now(timezone.utc)
    return DataPrivacyLog(
        id=uuid.uuid4(),
        user_id=user.id,
        action="export_requested",
        status="ready",
        scheduled_for=now + timedelta(days=7),
        created_at=now,
    )


def _seed(db_session_factory, *rows) -> None:
    async def seed_data():
        async with db_session_factory() as session:
            session.add_all(rows)
            await session.commit()

    asyncio.run(seed_data())


def _headers(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(str(user.id))}"}


def test_export_is_ready_until_it_is_downloaded(
    client, db_session_factory, exports_dir, monkeypatch
):
    user = _make_user("export@example.com")
    headers = _headers(user)
    _seed(db_session_factory, user)

    requested = client.post("/api/v1/privacy/export", headers=headers).json()
    assert requested["status"] == "pending"

    monkeypatch.setattr(scheduler, "SessionLocal", db_session_factory)
    asyncio.run(scheduler.process_data_exports())

    my_data = client.get("/api/v1/privacy/my-data", headers=headers).json()
    assert [item["status"] for item in my_data["pending_requests"]] == ["ready"]
    assert my_data["last_export"]["scheduled_for"] is not None

    # Asking again while a copy is ready gives the same request back.
    again = client.post("/api/v1/privacy/export", headers=headers).json()
    assert again["request_id"] == requested["request_id"]

    url = f"/api/v1/privacy/export/{requested['request_id']}"
    response = client.get(url, headers=headers)
    assert response.status_code == 200
    assert response.json()["user"]["email"] == user.email

    my_data = client.get("/api/v1/privacy/my-data", headers=headers).json()
    assert my_data["pending_requests"] == []
    assert my_data["last_export"]["status"] == "fetched"

    # A download that was cut off can be tried again.
    assert client.get(url, headers=headers).status_code == 200


def test_export_download_is_for_the_member_who_asked(
    client, db_session_factory, exports_dir
):
    owner = _make_user("owner@example.com")
    other = _make_user("other@example.com")
    log = _make_ready_log(owner)
    (exports_dir / f"export_{owner.id}_{log.id}.json").write_text('{"ok": true}')
    url = f"/api/v1/privacy/export/{log.id}"
    owner_headers, other_headers = _headers(owner), _headers(other)
    _seed(db_session_factory, owner, other, log)

    assert client.get(url).status_code in (401, 403)
    assert client.get(url, headers=other_headers).status_code == 404

    my_data = client.get("/api/v1/privacy/my-data", headers=owner_headers).json()
    assert my_data["last_export"]["status"] == "ready"
    response = client.get(url, headers=owner_headers)
    assert response.status_code == 200
    assert response.json() == {"ok": True}


def test_export_without_a_file_can_be_requested_again(
    client, db_session_factory, exports_dir
):
    user = _make_user("nofile@example.com")
    log = _make_ready_log(user)
    log_id = str(log.id)
    headers = _headers(user)
    _seed(db_session_factory, user, log)

    response = client.get(f"/api/v1/privacy/export/{log_id}", headers=headers)
    assert response.status_code == 404

    my_data = client.get("/api/v1/privacy/my-data", headers=headers).json()
    assert my_data["pending_requests"] == []
    assert my_data["last_export"]["status"] == "expired"

    requested = client.post("/api/v1/privacy/export", headers=headers).json()
    assert requested["status"] == "pending"
    assert requested["request_id"] != log_id
