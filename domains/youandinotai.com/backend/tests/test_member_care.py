"""Small rules members and the operator rely on day to day."""

import asyncio
import uuid
from datetime import date, datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import rate_limit_redis
from app.auth import get_current_user
from app.config import get_settings
from app.main import app
from app.middleware.cache_headers import _match_cache_tier
from app.models import (
    Match,
    RevenueAllocation,
    SafetyCase,
    SupportTicket,
    Swipe,
    User,
)
from app.routers import swipe as swipe_router
from tests.helpers import override_user, seed, verified_profile


def person(email: str, **extra) -> User:
    fields = {
        "id": uuid.uuid4(),
        "email": email,
        "password_hash": "hashed",
        "display_name": "Member",
        "date_of_birth": date(1990, 1, 1),
        "bot_shield_verified": True,
        "is_active": True,
    }
    return User(**{**fields, **extra})


@pytest.fixture()
def signed_in():
    def _as(user):
        app.dependency_overrides[get_current_user] = override_user(user)

    yield _as
    app.dependency_overrides.pop(get_current_user, None)


def rows(factory, query):
    async def _run():
        async with factory() as session:
            return (await session.scalars(query)).all()

    return asyncio.run(_run())


@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/boards/one/posts",
        "/api/v1/events",
        "/api/v1/volunteering",
        "/api/v1/marketing/content",
        "/api/v1/profiles/me",
        "/api/v1/messages/one",
        "/api/v1/verify/status",
        "/api/v1/safety/cases",
    ],
)
def test_answers_for_one_member_are_not_kept(path):
    assert _match_cache_tier(path) == ("private, no-store", 0)


def test_too_many_requests_is_answered_with_429_and_a_wait():
    small = FastAPI()
    small.add_middleware(rate_limit_redis.RedisRateLimitMiddleware)
    limited = AsyncMock(return_value=(False, 0, 9999999999.0))
    with patch.object(rate_limit_redis, "check_rate_limit", limited):
        answer = TestClient(small, raise_server_exceptions=False).get("/")
    assert answer.status_code == 429
    assert int(answer.headers["Retry-After"]) > 0
    assert answer.json()["code"] == "RATE_LIMIT_EXCEEDED"


def test_the_badge_follows_the_account(client, db_session_factory, signed_in):
    me, other = person("me@example.com"), person("other@example.com")
    mine, theirs = verified_profile(me), verified_profile(other)
    mine.verified = theirs.verified = False
    seed(me, other, mine, theirs, db_session_factory=db_session_factory)
    signed_in(me)

    assert client.get("/api/v1/profiles/me").json()["verified"] is True
    assert client.get(f"/api/v1/profiles/{other.id}").json()["verified"] is True
    assert client.get("/api/v1/discover/preview").json()[0]["verified"] is True
    summary = client.get("/api/v1/privacy/my-data").json()["profile"]
    assert summary["verified"] is True


def test_a_safety_message_to_support_opens_a_case(
    client, db_session_factory, signed_in
):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)

    text = "Someone sent me a threat and I want to report user Sam"
    answer = client.post("/api/v1/support/chat", json={"message": text})
    assert answer.json()["category"] == "safety"

    (case,) = rows(db_session_factory, select(SafetyCase))
    assert case.kind == "user_report"
    assert case.contact == me.email
    assert case.details["details"] == text
    assert case.details["ticket_ids"] == [answer.json()["ticket"]["id"]]


def test_other_support_messages_open_no_case(client, db_session_factory, signed_in):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)
    client.post(
        "/api/v1/support/chat",
        json={"message": "Where is my zebra?", "force_ticket": True},
    )
    assert rows(db_session_factory, select(SafetyCase)) == []


def test_every_open_case_can_be_reached(
    client, db_session_factory, signed_in, monkeypatch
):
    me = person("operator@example.com")
    start = datetime(2026, 12, 1, tzinfo=timezone.utc)
    cases = [
        SafetyCase(
            number=f"YA-{n:03}",
            kind="removal_request",
            created_at=start + timedelta(minutes=n),
        )
        for n in range(103)
    ]
    seed(me, *cases, db_session_factory=db_session_factory)
    monkeypatch.setattr(get_settings(), "support_operator_emails", me.email)
    signed_in(me)

    first = client.get("/api/v1/safety/cases").json()
    rest = client.get("/api/v1/safety/cases?offset=100").json()
    assert len(first) == 100
    assert [case["number"] for case in rest] == ["YA-100", "YA-101", "YA-102"]


def test_the_founding_report_counts_sales_and_leaves_out_refunds(
    client, db_session_factory, monkeypatch
):
    def sale(number, **extra):
        return RevenueAllocation(
            source_event_id=f"e{number}",
            square_payment_id=f"p{number}",
            payment_tier="founding_member",
            gross_amount_cents=100,
            reserve_amount_cents=0,
            operating_amount_cents=100,
            **extra,
        )

    seed(
        sale(1),
        sale(2, status="refunded"),
        db_session_factory=db_session_factory,
    )
    from app.routers.metrics import _require_metrics_key

    monkeypatch.setitem(app.dependency_overrides, _require_metrics_key, lambda: None)
    answer = client.get("/api/v1/metrics/founding-members")
    assert answer.status_code == 200
    payments = [row["square_payment_id"] for row in answer.json()["conversions"]]
    assert payments == ["p1"]


def test_a_like_waits_for_the_other_half_of_the_pair():
    """Postgres makes two likes between the same two people take turns."""
    a, b = uuid.uuid4(), uuid.uuid4()
    db = SimpleNamespace(
        get_bind=lambda: SimpleNamespace(dialect=SimpleNamespace(name="postgresql")),
        execute=AsyncMock(),
    )
    asyncio.run(swipe_router.one_at_a_time(db, a, b))
    asyncio.run(swipe_router.one_at_a_time(db, b, a))
    one, two = (
        str(c.args[0].compile(compile_kwargs={"literal_binds": True}))
        for c in db.execute.await_args_list
    )
    assert "pg_advisory_xact_lock" in one
    assert one == two


def test_two_likes_make_one_match(client, db_session_factory, signed_in):
    a, b = person("a@example.com"), person("b@example.com")
    seed(
        a,
        b,
        verified_profile(a),
        verified_profile(b),
        db_session_factory=db_session_factory,
    )
    for me, other in ((a, b), (b, a)):
        signed_in(me)
        answer = client.post(
            "/api/v1/swipe", json={"target_id": str(other.id), "direction": "like"}
        )
    assert answer.json()["matched"] is True
    assert len(rows(db_session_factory, select(Match))) == 1
    assert len(rows(db_session_factory, select(Swipe))) == 2


def test_a_repeated_like_is_kept_once(client, db_session_factory, signed_in):
    a, b = person("a@example.com"), person("b@example.com")
    seed(
        a,
        b,
        verified_profile(a),
        verified_profile(b),
        db_session_factory=db_session_factory,
    )
    signed_in(a)
    turn = AsyncMock()
    with patch("app.routers.discovery.one_at_a_time", turn, create=True):
        for _ in range(2):
            answer = client.post("/api/v1/discover/like", json={"target_id": str(b.id)})
            assert answer.json()["matched"] is False
    assert turn.await_count == 2
    assert len(rows(db_session_factory, select(Swipe))) == 1


def test_a_safety_case_holds_everything_the_member_wrote(
    client, db_session_factory, signed_in
):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)
    client.post(
        "/api/v1/support/chat",
        json={
            "message": "I feel unsafe",
            "transcript": [
                {"role": "user", "content": "A member told me they are under 18"},
                {"role": "assistant", "content": "Thank you for telling us"},
            ],
        },
    )
    (case,) = rows(db_session_factory, select(SafetyCase))
    assert case.category == "minor_safety"
    assert case.details["details"] == (
        "A member told me they are under 18\nI feel unsafe"
    )


def test_a_safety_ticket_opens_a_case_too(client, db_session_factory, signed_in):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)
    answer = client.post(
        "/api/v1/support/tickets", json={"message": "This is a threat to me"}
    )
    assert answer.json()["category"] == "safety"
    assert len(rows(db_session_factory, select(SafetyCase))) == 1


def test_more_safety_messages_join_the_open_case(client, db_session_factory, signed_in):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)

    def write(text):
        client.post("/api/v1/support/chat", json={"message": text})
        return rows(
            db_session_factory, select(SafetyCase).order_by(SafetyCase.created_at)
        )

    write("I feel unsafe")
    (case,) = write("It is harassment")
    assert case.details["details"] == "I feel unsafe\n\nIt is harassment"
    assert len(case.details["ticket_ids"]) == 2
    assert [c.category for c in write("The person is a minor")] == [
        "other",
        "minor_safety",
    ]


def test_finishing_a_case_closes_its_support_tickets(
    client, db_session_factory, signed_in, monkeypatch
):
    me, operator = person("me@example.com"), person("operator@example.com")
    seed(me, operator, db_session_factory=db_session_factory)
    signed_in(me)
    for text in ("I feel unsafe", "It is harassment"):
        client.post("/api/v1/support/chat", json={"message": text})
    (case,) = rows(db_session_factory, select(SafetyCase))
    monkeypatch.setattr(get_settings(), "support_operator_emails", operator.email)
    signed_in(operator)
    answer = client.post(
        f"/api/v1/safety/cases/{case.id}/actions",
        json={"action": "close", "outcome": "no_violation"},
    )
    assert answer.status_code == 200, answer.text
    tickets = rows(db_session_factory, select(SupportTicket))
    assert [t.status for t in tickets] == ["closed", "closed"]


def test_marketing_drafts_are_for_the_operator(client, db_session_factory, signed_in):
    me = person("me@example.com")
    seed(me, db_session_factory=db_session_factory)
    signed_in(me)
    assert client.get("/api/v1/marketing/content").status_code == 403
    one = f"/api/v1/marketing/content/{uuid.uuid4()}"
    assert client.get(one).status_code == 403


def test_open_live_connection_does_not_hold_a_database_session(
    db_session_factory, monkeypatch
):
    """A chat can stay open for hours; its database session must not."""
    from app.dependencies import websocket_auth

    member = person("live@example.com")

    async def _run():
        async with db_session_factory() as session:
            session.add(member)
            await session.commit()

        async def _load(db, _token):
            return await db.scalar(select(User).where(User.id == member.id))

        monkeypatch.setattr(websocket_auth, "load_session_user", _load)
        async with db_session_factory() as session:
            user = await websocket_auth.get_current_websocket_user(
                websocket=MagicMock(), token="t", db=session
            )
            assert not session.in_transaction()
            assert str(user.id) == str(member.id)
            assert user.bot_shield_verified is True
            assert user.is_active is True

    asyncio.run(_run())
