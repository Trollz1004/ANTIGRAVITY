"""What members see of each other follows blocks, status and privacy choices."""

import json
import logging
import uuid
from datetime import date, datetime, timedelta, timezone
from unittest.mock import patch

import pytest
from starlette.websockets import WebSocketDisconnect

from app.auth import create_access_token
from app.models import (
    Board,
    Comment,
    Event,
    Match,
    Message,
    Post,
    Profile,
    User,
    UserBlock,
    VolunteerOpportunity,
)
from app.routers import messages as messages_module
from app.verification_service import promote_user_verification_if_ready
from tests.helpers import seed, verified_profile

API = "/api/v1"


def member(name: str, **kwargs) -> User:
    fields = {
        "id": uuid.uuid4(),
        "email": f"{uuid.uuid4().hex[:8]}@example.com",
        "password_hash": "x",
        "display_name": name,
        "date_of_birth": date(1990, 1, 1),
        "bot_shield_verified": True,
        "is_active": True,
        **kwargs,
    }
    return User(**fields)


def bearer(user: User) -> dict:
    return {"Authorization": f"Bearer {create_access_token(str(user.id))}"}


@pytest.fixture()
def pair(db_session_factory):
    """Ann and Ben, where Ben has blocked Ann, plus Cat who blocked nobody."""
    ann, ben, cat = member("Ann"), member("Ben"), member("Cat")
    seed(ann, ben, cat, db_session_factory=db_session_factory)
    seed(
        *(verified_profile(u, location="Tampa") for u in (ann, ben, cat)),
        UserBlock(id=uuid.uuid4(), blocker_id=ben.id, blocked_id=ann.id),
        db_session_factory=db_session_factory,
    )
    return ann, ben, cat


@pytest.fixture()
def change(db_session_factory):
    """Write to the database while a connection is open."""

    def _change(portal, *new, **updates):
        async def _run():
            async with db_session_factory() as session:
                for item in new:
                    session.add(item)
                for key, (model, pk, value) in updates.items():
                    setattr(await session.get(model, pk), key, value)
                await session.commit()

        portal.call(_run)

    return _change


@pytest.mark.parametrize("reason", ["block", "match closed", "other left", "ok"])
def test_an_open_chat_follows_changes(client, db_session_factory, change, reason):
    ann, ben = member("Ann"), member("Ben")
    match = Match(id=uuid.uuid4(), user_a=ann.id, user_b=ben.id, status="active")
    seed(ann, ben, match, db_session_factory=db_session_factory)
    token = create_access_token(str(ann.id))

    with patch.object(messages_module, "SessionLocal", db_session_factory):
        with client.websocket_connect(f"{API}/ws/chat/{match.id}?token={token}") as ws:
            ws.send_text(json.dumps({"type": "message", "content": "hello"}))
            assert ws.receive_json()["content"] == "hello"
            if reason == "block":
                block = UserBlock(id=uuid.uuid4(), blocker_id=ben.id, blocked_id=ann.id)
                change(ws.portal, block)
            elif reason == "match closed":
                change(ws.portal, status=(Match, match.id, "unmatched"))
            elif reason == "other left":
                change(ws.portal, is_active=(User, ben.id, False))
            ws.send_text(json.dumps({"type": "message", "content": "again"}))
            if reason == "ok":
                assert ws.receive_json()["content"] == "again"
            else:
                with pytest.raises(WebSocketDisconnect):
                    ws.receive_json()


def test_a_closed_match_does_not_open_a_chat(client, db_session_factory):
    ann, ben = member("Ann"), member("Ben")
    match = Match(id=uuid.uuid4(), user_a=ann.id, user_b=ben.id, status="unmatched")
    seed(ann, ben, match, db_session_factory=db_session_factory)
    token = create_access_token(str(ann.id))
    with patch.object(messages_module, "SessionLocal", db_session_factory):
        with pytest.raises(WebSocketDisconnect):
            with client.websocket_connect(f"{API}/ws/chat/{match.id}?token={token}"):
                pass


@pytest.mark.parametrize("path", ["/discover", "/discover/preview"])
def test_browsing_leaves_out_blocked_members_both_ways(client, pair, path):
    ann, ben, cat = pair
    for viewer, hidden in ((ann, ben), (ben, ann)):
        response = client.get(f"{API}{path}", headers=bearer(viewer))
        assert response.status_code == 200, response.text
        ids = {p["user_id"] for p in response.json()}
        assert str(cat.id) in ids
        assert str(hidden.id) not in ids


def test_a_like_needs_an_available_profile(client, pair):
    ann, ben, cat = pair
    like = f"{API}/discover/like"
    blocked = client.post(like, json={"target_id": str(ben.id)}, headers=bearer(ann))
    assert blocked.status_code == 404
    fine = client.post(like, json={"target_id": str(cat.id)}, headers=bearer(ann))
    assert fine.status_code == 200


def test_a_closed_match_is_not_reported_as_a_match(client, pair, db_session_factory):
    ann, _, cat = pair
    seed(
        Match(id=uuid.uuid4(), user_a=ann.id, user_b=cat.id, status="unmatched"),
        db_session_factory=db_session_factory,
    )
    response = client.post(
        f"{API}/discover/like", json={"target_id": str(cat.id)}, headers=bearer(ann)
    )
    assert response.json() == {"matched": False, "match_id": None}


def test_events_and_volunteering_leave_out_blocked_hosts(
    client, pair, db_session_factory
):
    ann, ben, cat = pair
    when = datetime.now(timezone.utc) + timedelta(days=5)
    event = Event(
        id=uuid.uuid4(),
        organizer_id=ben.id,
        title="Picnic",
        description="d",
        location="Park",
        event_date=when,
        category="social",
    )
    opp = VolunteerOpportunity(
        id=uuid.uuid4(),
        created_by=ben.id,
        title="Food bank",
        organization="Food bank",
        description="d",
        location="Hall",
        category="food",
        hours_estimate=2,
    )
    seed(event, opp, db_session_factory=db_session_factory)
    for path, join in (
        ("/events", f"/events/{event.id}/rsvp"),
        ("/volunteer", f"/volunteer/{opp.id}/signup"),
    ):
        assert client.get(API + path, headers=bearer(ann)).json() == []
        assert len(client.get(API + path, headers=bearer(cat)).json()) == 1
        assert client.post(API + join, headers=bearer(ann)).status_code == 404
        assert client.post(API + join, headers=bearer(cat)).status_code == 200


def test_comments_need_an_available_post(client, pair, db_session_factory):
    ann, ben, cat = pair
    board = Board(id=uuid.uuid4(), slug="b1", name="B", description="d")
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=ben.id, title="t", body="b"
    )
    seed(board, db_session_factory=db_session_factory)
    seed(post, db_session_factory=db_session_factory)
    seed(
        Comment(id=uuid.uuid4(), post_id=post.id, author_id=cat.id, body="hi"),
        db_session_factory=db_session_factory,
    )
    url = f"{API}/boards/b1/posts/{post.id}/comments"
    assert client.get(url, headers=bearer(ann)).status_code == 404
    assert client.post(url, json={"body": "x"}, headers=bearer(ann)).status_code == 404
    assert len(client.get(url, headers=bearer(cat)).json()) == 1
    assert client.post(url, json={"body": "x"}, headers=bearer(cat)).status_code == 201


def test_a_double_date_needs_members_who_can_meet(client, pair, db_session_factory):
    ann, ben, cat = pair
    dan, eve = member("Dan"), member("Eve")
    a = Match(id=uuid.uuid4(), user_a=ann.id, user_b=cat.id, status="active")
    b = Match(id=uuid.uuid4(), user_a=ben.id, user_b=dan.id, status="active")
    c = Match(id=uuid.uuid4(), user_a=dan.id, user_b=eve.id, status="active")
    seed(dan, eve, db_session_factory=db_session_factory)
    seed(a, b, c, db_session_factory=db_session_factory)

    def propose(one, two):
        body = {"match_a_id": str(one.id), "match_b_id": str(two.id)}
        url = f"{API}/double-dates/propose"
        return client.post(url, json=body, headers=bearer(ann)).status_code

    assert propose(a, b) == 403
    assert propose(a, c) == 201


def test_location_is_shown_only_when_the_member_shares_it(
    client, pair, db_session_factory
):
    ann, _, _ = pair
    shy = member("Shy")
    seed(shy, db_session_factory=db_session_factory)
    seed(
        Profile(
            id=uuid.uuid4(),
            user_id=shy.id,
            verified=True,
            location="Ocala",
            location_enabled=False,
        ),
        db_session_factory=db_session_factory,
    )
    for path in (f"/profiles/{shy.id}", "/discover", "/discover/preview"):
        response = client.get(API + path, headers=bearer(ann))
        assert response.status_code == 200, response.text
        assert "Ocala" not in response.text
        assert "Shy" in response.text
    own = client.get(f"{API}/profiles/me", headers=bearer(shy))
    assert own.json()["location"] == "Ocala"


def test_a_refused_form_is_not_repeated_back_or_logged(client, caplog):
    with caplog.at_level(logging.WARNING):
        response = client.post(
            f"{API}/auth/login", json={"email": "nope", "password": ["my-secret-word"]}
        )
    assert response.status_code == 422
    assert "my-secret-word" not in response.text
    assert response.json()["detail"][0]["loc"]
    logged = " ".join(str(record.__dict__) for record in caplog.records)
    assert "my-secret-word" not in logged


def test_message_history_pages_by_time(client, pair, db_session_factory):
    ann, _, cat = pair
    match = Match(id=uuid.uuid4(), user_a=ann.id, user_b=cat.id, status="active")
    now = datetime(2026, 1, 2, tzinfo=timezone.utc)
    seed(match, db_session_factory=db_session_factory)
    seed(
        *(
            Message(
                id=uuid.uuid4(),
                match_id=match.id,
                sender_id=ann.id,
                content=text,
                created_at=now + timedelta(days=days),
            )
            for text, days in (("old", -1), ("new", 1))
        ),
        db_session_factory=db_session_factory,
    )
    url = f"{API}/messages/{match.id}"
    page = client.get(url, params={"before": now.isoformat()}, headers=bearer(ann))
    assert [m["content"] for m in page.json()] == ["old"]
    bad = client.get(url, params={"before": "yesterday"}, headers=bearer(ann))
    assert bad.status_code == 422


@pytest.mark.asyncio
async def test_a_closed_account_is_not_verified_again():
    closed = member("Closed", bot_shield_verified=False, is_active=False)
    assert await promote_user_verification_if_ready(None, closed) is False
