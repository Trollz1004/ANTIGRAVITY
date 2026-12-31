# ruff: noqa: F811
"""What happens after a member reports someone or writes to support."""

import asyncio
import uuid
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select

from app.models import (
    Board,
    Comment,
    DataPrivacyLog,
    Match,
    Post,
    SafetyCase,
    SupportTicket,
    User,
    UserReport,
    VerificationEvent,
)
from app.routers import safety_cases as desk
from tests.helpers import seed, verified_profile
from tests.test_safety_cases import (  # noqa: F401
    CASES,
    factory,
    fetch,
    make_user,
    only_case,
    operator,
    purge,
    signed_in,
)


@pytest.fixture()
def pair(factory, signed_in):
    member, other = make_user("one@example.com", "One"), make_user("two@example.com")
    seed(member, other, db_session_factory=factory)
    seed(verified_profile(member), verified_profile(other), db_session_factory=factory)
    signed_in(member)
    return member, other


def report(client, target, **fields):
    body = {"reason": "harassment", "source": "chat", **fields}
    return client.post(f"/api/v1/safety/users/{target.id}/report", json=body)


def act(client, case_id, **fields):
    return client.post(f"{CASES}/{case_id}/actions", json=fields)


def write_to_support(client, message):
    response = client.post("/api/v1/support/tickets", json={"message": message})
    assert response.status_code in (200, 201), response.text


def test_ticket_lists_open_after_a_report(client, pair, signed_in, operator):
    assert report(client, pair[1]).status_code == 201
    assert client.get("/api/v1/support/tickets").status_code == 200
    signed_in(operator)
    listed = client.get("/api/v1/support/operator/tickets")
    assert listed.status_code == 200
    assert len(listed.json()) == 1


def test_new_words_in_an_open_case_are_sent_again(client, factory, pair):
    write_to_support(client, "Someone here is a scammer who asked me for money")
    first = only_case(factory)

    async def mark_told():
        async with factory() as db:
            (await db.get(SafetyCase, first.id)).alerted_at = first.created_at
            await db.commit()

    asyncio.run(mark_told())
    write_to_support(client, "Someone here is a scammer who asked me for money")
    assert only_case(factory).alerted_at is not None
    write_to_support(client, "I want to kill myself")
    assert only_case(factory).alerted_at is None


def test_details_decide_the_category_too(client, factory, pair):
    author = pair[1]
    assert report(client, author, details="She told me she's 14").status_code == 201
    board = Board(id=uuid.uuid4(), slug="b", name="B", description="B")
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=author.id, title="T", body="B"
    )
    seed(board, db_session_factory=factory)
    seed(post, db_session_factory=factory)
    url = f"/api/v1/boards/posts/{post.id}/report"
    client.post(url, json={"reason": "spam", "details": "This person is 14"})
    cases = fetch(factory, select(SafetyCase))
    assert [case.category for case in cases] == ["minor_safety"] * 2


def test_long_reason_fits_the_ticket(client, factory, pair):
    assert report(client, pair[1], reason="r" * 100).status_code == 201
    board = Board(id=uuid.uuid4(), slug="b", name="B", description="B")
    seed(board, db_session_factory=factory)
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=pair[1].id, title="T", body="B"
    )
    seed(post, db_session_factory=factory)
    client.post(f"/api/v1/boards/posts/{post.id}/report", json={"reason": "r" * 500})
    tickets = fetch(factory, select(SupportTicket))
    assert len(tickets) == 2
    assert all(len(ticket.escalation_reason) <= 100 for ticket in tickets)
    assert "r" * 500 in str([ticket.transcript for ticket in tickets])


def test_a_hidden_member_can_still_be_reported_and_blocked(
    client, factory, pair, signed_in, operator
):
    member, other = pair
    report(client, other)
    signed_in(operator)
    assert act(client, only_case(factory).id, action="hide_account").status_code == 200
    signed_in(member)
    assert report(client, other).status_code == 201
    url = f"/api/v1/safety/users/{other.id}/block"
    assert client.post(url, json={}).status_code == 200


def test_hiding_ends_open_connections(
    client, factory, pair, signed_in, operator, monkeypatch
):
    closed = []

    async def close(user_id):
        closed.append(user_id)

    monkeypatch.setattr(desk, "close_live_connections", close, raising=False)
    report(client, pair[1])
    signed_in(operator)
    act(client, only_case(factory).id, action="hide_account")
    assert closed == [pair[1].id]


def test_closing_a_case_closes_its_report_and_ticket(
    client, factory, pair, signed_in, operator
):
    report(client, pair[1])
    signed_in(operator)
    done = act(client, only_case(factory).id, action="close", outcome="no_violation")
    assert done.status_code == 200, done.text
    assert fetch(factory, select(SupportTicket))[0].status == "closed"
    assert fetch(factory, select(UserReport))[0].status == "closed"


def test_a_child_safety_case_keeps_its_member(
    client, factory, pair, signed_in, operator
):
    third = make_user("three@example.com", "Three")
    seed(third, db_session_factory=factory)
    report(client, pair[1], details="He is 15")
    signed_in(operator)
    case_id = only_case(factory).id
    other = act(client, case_id, action="hide_account", user_id=str(third.id))
    assert other.status_code == 409
    assert only_case(factory).subject_user_id == pair[1].id
    assert fetch(factory, select(User).where(User.id == third.id))[0].is_active


def test_the_longest_profile_answers_can_be_saved(client, pair):
    saved = client.put("/api/v1/profiles/me", json={"bio": "b" * 900})
    assert saved.status_code == 200, saved.text


def test_a_badge_refunded_while_hidden_stays_off(
    client, factory, pair, signed_in, operator
):
    other = pair[1]
    report(client, other)
    signed_in(operator)
    case_id = only_case(factory).id
    act(client, case_id, action="hide_account")
    paid_back = VerificationEvent(
        id=uuid.uuid4(),
        user_id=other.id,
        challenge_type="payment",
        status="refunded",
        amount_cents=100,
    )
    seed(paid_back, db_session_factory=factory)
    assert act(client, case_id, action="restore_account").status_code == 200
    account = fetch(factory, select(User).where(User.id == other.id))[0]
    assert account.is_active
    assert not account.bot_shield_verified


# ── Account deletion ──


def ask_to_leave(factory, user, days=-1):
    log = DataPrivacyLog(
        id=uuid.uuid4(),
        user_id=user.id,
        action="delete_requested",
        status="pending",
        scheduled_for=datetime.now(timezone.utc) + timedelta(days=days),
    )
    seed(log, db_session_factory=factory)


def hold(factory, user):
    case = SafetyCase(
        number="YA-HELD",
        kind="user_report",
        category="other",
        status="closed",
        subject_user_id=user.id,
        hold_until=datetime.now(timezone.utc) + timedelta(days=90),
    )
    seed(case, db_session_factory=factory)


@pytest.mark.parametrize("shared", ["conversation", "comment"])
def test_deletion_waits_for_records_shared_with_a_held_member(
    factory, pair, monkeypatch, shared
):
    member, other = pair
    if shared == "conversation":
        match = Match(id=uuid.uuid4(), user_a=other.id, user_b=member.id)
        seed(match, db_session_factory=factory)
    else:
        board = Board(id=uuid.uuid4(), slug="b", name="B", description="B")
        seed(board, db_session_factory=factory)
        post = Post(
            id=uuid.uuid4(),
            board_id=board.id,
            author_id=member.id,
            title="T",
            body="B",
        )
        seed(post, db_session_factory=factory)
        comment = Comment(
            id=uuid.uuid4(), post_id=post.id, author_id=other.id, body="C"
        )
        seed(comment, db_session_factory=factory)
    hold(factory, other)
    ask_to_leave(factory, member)
    purge(factory, monkeypatch)
    assert len(fetch(factory, select(User))) == 2


def test_an_operator_account_is_never_removed(
    client, factory, operator, signed_in, monkeypatch
):
    signed_in(operator)
    assert client.post("/api/v1/privacy/delete").status_code == 400
    ask_to_leave(factory, operator)
    purge(factory, monkeypatch)
    assert len(fetch(factory, select(User))) == 1


def test_a_member_can_take_a_deletion_request_back(client, factory, pair, monkeypatch):
    assert client.post("/api/v1/privacy/delete/cancel").status_code == 404
    ask_to_leave(factory, pair[0])
    ask_to_leave(factory, pair[0])
    response = client.post("/api/v1/privacy/delete/cancel")
    assert response.status_code == 200, response.text
    assert response.json()["status"] == "cancelled"
    assert client.get("/api/v1/privacy/my-data").json()["pending_requests"] == []
    purge(factory, monkeypatch)
    assert len(fetch(factory, select(User))) == 2


def test_a_cleared_profile_answer_is_saved(client, pair):
    first = {"bio": "Hello", "location": "Town", "gender": "a", "looking_for": "b"}
    assert client.put("/api/v1/profiles/me", json=first).status_code == 200
    cleared = dict.fromkeys(first)
    body = client.put("/api/v1/profiles/me", json=cleared).json()
    assert {name: body[name] for name in cleared} == cleared
    # A field that is not sent stays as it was.
    client.put("/api/v1/profiles/me", json={"bio": "Back"})
    assert client.put("/api/v1/profiles/me", json={}).json()["bio"] == "Back"
