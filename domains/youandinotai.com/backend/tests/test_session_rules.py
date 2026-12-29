"""Which sessions the API and its live connections accept."""

import asyncio
import uuid
from datetime import date
from unittest.mock import patch

import pytest
from starlette.websockets import WebSocketDisconnect

from app.auth import (
    create_access_token,
    create_refresh_token,
    hash_password,
    revoke_all_user_tokens,
)
from app.config import get_settings
from app.models import Match, User
from app.routers import messages as messages_module
from tests.helpers import seed

REGISTER = "/api/v1/auth/register"
LOGIN = "/api/v1/auth/login"
GOOGLE = "/api/v1/auth/google"
ME = "/api/v1/auth/me"


def member(email: str | None = None, password: str = "password123") -> User:
    return User(
        id=uuid.uuid4(),
        email=email or f"{uuid.uuid4().hex[:8]}@example.com",
        password_hash=hash_password(password),
        display_name="Member",
        date_of_birth=date(1990, 1, 1),
        bot_shield_verified=True,
        is_active=True,
    )


def bearer(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def google(client, email: str, sub: str = "google-1", **claims):
    info = {"email": email, "sub": sub, "email_verified": True, "name": "G", **claims}
    with patch("app.routers.auth.verify_google_token", return_value=info):
        return client.post(
            GOOGLE, json={"id_token": "t", "date_of_birth": "1990-01-01"}
        )


@pytest.fixture()
def chat(client, db_session_factory):
    alice, bob = member(), member()
    match = Match(id=uuid.uuid4(), user_a=alice.id, user_b=bob.id, status="active")
    seed(alice, bob, match, db_session_factory=db_session_factory)

    def _open(token):
        with patch.object(messages_module, "SessionLocal", db_session_factory):
            with client.websocket_connect(f"/api/v1/ws/chat/{match.id}?token={token}"):
                return True

    return alice, _open


def test_only_an_access_token_opens_member_routes(client, db_session_factory):
    user = member()
    seed(user, db_session_factory=db_session_factory)
    good = create_access_token(str(user.id), password_hash=user.password_hash)
    assert client.get(ME, headers=bearer(good)).status_code == 200
    renewal = create_refresh_token(str(user.id))
    assert client.get(ME, headers=bearer(renewal)).status_code == 401


def test_only_an_access_token_opens_a_live_connection(chat):
    alice, open_chat = chat
    assert open_chat(create_access_token(str(alice.id)))
    with pytest.raises(WebSocketDisconnect):
        open_chat(create_refresh_token(str(alice.id)))


def test_a_live_connection_needs_a_token_for_the_current_password(chat):
    alice, open_chat = chat
    assert open_chat(
        create_access_token(str(alice.id), password_hash=alice.password_hash)
    )
    old = create_access_token(str(alice.id), password_hash=hash_password("older-one"))
    with pytest.raises(WebSocketDisconnect):
        open_chat(old)


def test_linking_google_starts_the_account_fresh(client):
    signup = client.post(
        REGISTER,
        json={
            "email": "owner@example.com",
            "password": "first-password",
            "display_name": "Owner",
            "date_of_birth": "1990-01-01",
            "accepted_terms": True,
            "accepted_cookie_policy": True,
            "confirmed_over_18": True,
        },
    )
    assert signup.status_code in (200, 201), signup.text
    before = signup.json()

    linked = google(client, "owner@example.com")
    assert linked.status_code == 200, linked.text
    assert (
        client.get(ME, headers=bearer(linked.json()["access_token"])).status_code == 200
    )

    password = client.post(
        LOGIN, json={"email": "owner@example.com", "password": "first-password"}
    )
    assert password.status_code == 401
    assert client.get(ME, headers=bearer(before["access_token"])).status_code == 401
    renew = client.post(
        "/api/v1/auth/refresh", json={"refresh_token": before["refresh_token"]}
    )
    assert renew.status_code == 401


def test_google_sign_in_needs_a_confirmed_address(client):
    assert google(client, "new@example.com", email_verified=False).status_code == 401


def test_google_sign_in_keeps_to_the_linked_google_account(client):
    assert google(client, "same@example.com", sub="one").status_code == 200
    assert google(client, "same@example.com", sub="one").status_code == 200
    assert google(client, "same@example.com", sub="two").status_code == 401


def test_operator_addresses_are_not_open_for_sign_up(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "support_operator_emails", "desk@example.com")
    response = client.post(
        REGISTER,
        json={
            "email": "Desk@example.com",
            "password": "long-enough-1",
            "display_name": "Someone",
            "date_of_birth": "1990-01-01",
            "accepted_terms": True,
            "accepted_cookie_policy": True,
            "confirmed_over_18": True,
        },
    )
    assert response.status_code == 409, response.text


def test_an_older_session_does_not_end_a_newer_one(client, db_session_factory):
    """A device still holding a session from before a reset only signs itself out."""
    first = google(client, "two@example.com").json()

    async def _end_all():
        async with db_session_factory() as db:
            await revoke_all_user_tokens(db, uuid.UUID(first["user_id"]))

    asyncio.run(_end_all())
    second = google(client, "two@example.com").json()

    renew = "/api/v1/auth/refresh"
    old = client.post(renew, json={"refresh_token": first["refresh_token"]})
    assert old.status_code == 401
    new = client.post(renew, json={"refresh_token": second["refresh_token"]})
    assert new.status_code == 200, new.text


def test_an_open_chat_ends_with_its_session(client, db_session_factory):
    alice, bob = member("alice@example.com"), member()
    match = Match(id=uuid.uuid4(), user_a=alice.id, user_b=bob.id, status="active")
    seed(alice, bob, match, db_session_factory=db_session_factory)
    url = f"/api/v1/ws/chat/{match.id}?token="
    old = create_access_token(str(alice.id), password_hash=alice.password_hash)
    bobs = create_access_token(str(bob.id), password_hash=bob.password_hash)
    with patch.object(messages_module, "SessionLocal", db_session_factory):
        with (
            client.websocket_connect(url + old) as before,
            client.websocket_connect(url + bobs) as other,
        ):
            # Linking Google starts the account fresh, as a password reset does.
            linked = google(client, "alice@example.com")
            assert linked.status_code == 200, linked.text
            other.send_text('{"type": "message", "content": "hello"}')
            assert "hello" in other.receive_text()
            with pytest.raises(WebSocketDisconnect):
                before.receive_text()
