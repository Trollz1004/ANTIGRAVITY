"""Removal requests, safety case records, operator actions and their alerts."""

import asyncio
import uuid
from datetime import date, datetime, timedelta, timezone

import pytest
from sqlalchemy import select

from app import safety_alerts
from app.auth import get_current_user
from app.config import get_settings
from app.main import app
from app.models import (
    Board,
    Comment,
    DataPrivacyLog,
    Match,
    Message,
    Post,
    Profile,
    SafetyCase,
    User,
)
from tests.helpers import override_user, seed, verified_profile

REMOVAL = "/api/v1/safety/removal-requests"
CASES = "/api/v1/safety/cases"

GOOD_REQUEST = {
    "full_name": "Pat Example",
    "contact": "pat@example.com",
    "location": "Photo on the profile named Sam, Orlando",
    "statement": "I never agreed to this being posted.",
    "good_faith": True,
}


def make_user(email: str, name: str = "Member") -> User:
    return User(
        id=uuid.uuid4(),
        email=email,
        password_hash="hashed",
        display_name=name,
        date_of_birth=date(1990, 1, 1),
        bot_shield_verified=True,
        is_active=True,
    )


@pytest.fixture()
def factory(client, db_session_factory):
    return db_session_factory


@pytest.fixture()
def operator(factory, monkeypatch):
    user = make_user("operator@example.com", "Operator")
    seed(user, db_session_factory=factory)
    monkeypatch.setattr(get_settings(), "support_operator_emails", user.email)
    return user


@pytest.fixture()
def signed_in():
    def _as(user):
        app.dependency_overrides[get_current_user] = override_user(user)

    yield _as
    app.dependency_overrides.pop(get_current_user, None)


def fetch(factory, query):
    async def _run():
        async with factory() as session:
            return (await session.scalars(query)).all()

    return asyncio.run(_run())


def only_case(factory) -> SafetyCase:
    cases = fetch(factory, select(SafetyCase))
    assert len(cases) == 1
    return cases[0]


def utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


# ── Public removal requests ──


def test_anyone_can_ask_for_removal_without_an_account(client, factory):
    response = client.post(REMOVAL, json=GOOD_REQUEST)
    assert response.status_code == 201, response.text
    body = response.json()

    case = only_case(factory)
    assert body["request_number"] == case.number
    assert case.kind == "removal_request"
    assert case.details["full_name"] == "Pat Example"
    assert utc(case.due_at) - utc(case.created_at) == timedelta(hours=48)


@pytest.mark.parametrize(
    "change",
    [
        {"good_faith": False},
        {"full_name": "  "},
        {"contact": ""},
        {"location": ""},
        {"location": "x" * 2001},
    ],
)
def test_incomplete_removal_request_is_refused(client, factory, change):
    response = client.post(REMOVAL, json={**GOOD_REQUEST, **change})
    assert response.status_code == 422
    assert fetch(factory, select(SafetyCase)) == []


def test_request_number_shows_status_and_no_personal_details(client):
    number = client.post(REMOVAL, json=GOOD_REQUEST).json()["request_number"]
    body = client.get(f"{REMOVAL}/{number.lower()}").json()
    assert body["status"] == "open"
    assert set(body) == {
        "request_number",
        "status",
        "outcome",
        "received_at",
        "due_at",
        "closed_at",
    }
    assert client.get(f"{REMOVAL}/YA-NOTAREALNUMBER").status_code == 404


def test_status_lookup_does_not_reveal_member_reports(client, factory):
    case = SafetyCase(number="YA-MEMBERREPORT1", kind="user_report", category="other")
    seed(case, db_session_factory=factory)
    assert client.get(f"{REMOVAL}/{case.number}").status_code == 404


def test_removal_request_about_someone_under_18_is_marked(client, factory):
    client.post(REMOVAL, json={**GOOD_REQUEST, "under_18": True})
    assert only_case(factory).category == "minor_safety"


# ── Member reports become cases ──


def test_chat_report_keeps_the_conversation(client, factory, signed_in):
    reporter, target = make_user("r@example.com"), make_user("t@example.com", "Target")
    match = Match(
        id=uuid.uuid4(), user_a=reporter.id, user_b=target.id, status="active"
    )
    seed(reporter, target, match, db_session_factory=factory)
    message = Message(
        id=uuid.uuid4(), match_id=match.id, sender_id=target.id, content="threat"
    )
    seed(message, db_session_factory=factory)
    signed_in(reporter)
    response = client.post(
        f"/api/v1/safety/users/{target.id}/report",
        json={
            "reason": "minor-risk",
            "details": "help",
            "source": "chat",
            "incidentDate": "2026-12-01",
            "urgency": "high",
            "context": {"affected-others": True, "uncomfortable-irl": False},
        },
    )
    assert response.status_code == 201, response.text
    case = only_case(factory)
    assert case.subject_user_id == target.id
    assert case.category == "minor_safety"
    assert case.snapshot["messages"][0]["content"] == "threat"
    assert case.details["urgency"] == "high"
    assert case.details["incident_date"] == "2026-12-01"
    assert case.details["context"] == ["affected-others"]


def test_post_report_keeps_the_post(client, factory, signed_in):
    reporter, author = make_user("r@example.com"), make_user("a@example.com")
    board = Board(id=uuid.uuid4(), name="General", description="", slug="general-x")
    seed(reporter, author, board, db_session_factory=factory)
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=author.id, title="T", body="B"
    )
    seed(post, db_session_factory=factory)
    signed_in(reporter)
    assert (
        client.post(
            f"/api/v1/boards/posts/{post.id}/report", json={"reason": "spam"}
        ).status_code
        == 200
    )
    case = only_case(factory)
    assert case.kind == "post_report"
    assert case.subject_user_id == author.id
    assert case.snapshot["posts"][0]["body"] == "B"


# ── Operator ──


def test_only_an_operator_can_open_cases(client, factory, signed_in, operator):
    client.post(REMOVAL, json=GOOD_REQUEST)
    member = make_user("m@example.com")
    seed(member, db_session_factory=factory)
    case_id = only_case(factory).id
    signed_in(member)
    assert client.get(CASES).status_code == 403
    assert client.get(f"{CASES}/search?q=me").status_code == 403
    assert (
        client.post(f"{CASES}/{case_id}/actions", json={"action": "close"}).status_code
        == 403
    )
    signed_in(operator)
    listed = client.get(CASES).json()
    assert [item["number"] for item in listed] == [only_case(factory).number]


def test_hide_and_restore_an_account(client, factory, signed_in, operator):
    viewer, target = make_user("v@example.com"), make_user("t@example.com", "Target")
    seed(viewer, target, db_session_factory=factory)
    seed(verified_profile(viewer), verified_profile(target), db_session_factory=factory)
    client.post(REMOVAL, json=GOOD_REQUEST)
    url = f"{CASES}/{only_case(factory).id}/actions"

    signed_in(operator)
    hidden = client.post(
        url, json={"action": "hide_account", "user_id": str(target.id)}
    )
    assert hidden.status_code == 200, hidden.text
    assert hidden.json()["account_hidden"] is True

    signed_in(viewer)
    names = [p["display_name"] for p in client.get("/api/v1/discover").json()]
    assert "Target" not in names
    row = fetch(factory, select(User).where(User.id == target.id))[0]
    assert row.is_active is False

    signed_in(operator)
    assert client.post(url, json={"action": "restore_account"}).status_code == 200
    row = fetch(factory, select(User).where(User.id == target.id))[0]
    assert (row.is_active, row.bot_shield_verified) == (True, True)


def test_restoring_does_not_grant_a_badge(client, factory, signed_in, operator):
    target = make_user("t@example.com")
    target.bot_shield_verified = False
    seed(target, db_session_factory=factory)
    client.post(REMOVAL, json=GOOD_REQUEST)
    url = f"{CASES}/{only_case(factory).id}/actions"
    signed_in(operator)
    client.post(url, json={"action": "hide_account", "user_id": str(target.id)})
    # A second press must not overwrite what the first one remembered.
    client.post(url, json={"action": "hide_account", "user_id": str(target.id)})
    client.post(url, json={"action": "restore_account"})
    row = fetch(factory, select(User).where(User.id == target.id))[0]
    assert (row.is_active, row.bot_shield_verified) == (True, False)


def test_an_account_hidden_by_two_cases_stays_hidden(
    client, factory, signed_in, operator
):
    target = make_user("t@example.com")
    seed(target, db_session_factory=factory)
    for _ in range(2):
        client.post(REMOVAL, json=GOOD_REQUEST)
    urls = [f"{CASES}/{c.id}/actions" for c in fetch(factory, select(SafetyCase))]
    signed_in(operator)
    for url in urls:
        client.post(url, json={"action": "hide_account", "user_id": str(target.id)})

    def row():
        return fetch(factory, select(User).where(User.id == target.id))[0]

    client.post(urls[0], json={"action": "restore_account"})
    assert row().is_active is False
    client.post(urls[1], json={"action": "restore_account"})
    assert (row().is_active, row().bot_shield_verified) == (True, True)


def test_operator_cannot_hide_an_operator(client, factory, signed_in, operator):
    client.post(REMOVAL, json=GOOD_REQUEST)
    signed_in(operator)
    response = client.post(
        f"{CASES}/{only_case(factory).id}/actions",
        json={"action": "hide_account", "user_id": str(operator.id)},
    )
    assert response.status_code == 400


def test_remove_content_blanks_it_and_keeps_the_original(
    client, factory, signed_in, operator
):
    author, other = make_user("a@example.com"), make_user("b@example.com")
    board = Board(id=uuid.uuid4(), name="General", description="", slug="general-x")
    match = Match(id=uuid.uuid4(), user_a=author.id, user_b=other.id, status="active")
    seed(author, other, board, match, db_session_factory=factory)
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=author.id, title="T", body="B"
    )
    message = Message(
        id=uuid.uuid4(), match_id=match.id, sender_id=author.id, content="M"
    )
    photo = "https://example.com/one.jpg"
    seed(
        post,
        message,
        verified_profile(author, photos=[photo]),
        verified_profile(other, photos=[photo, "https://example.com/two.jpg"]),
        db_session_factory=factory,
    )
    comment = Comment(id=uuid.uuid4(), post_id=post.id, author_id=author.id, body="C")
    seed(comment, db_session_factory=factory)
    client.post(REMOVAL, json=GOOD_REQUEST)
    url = f"{CASES}/{only_case(factory).id}/actions"
    signed_in(operator)
    for kind, target in (
        ("post", post.id),
        ("comment", comment.id),
        ("message", message.id),
        ("photos", author.id),
    ):
        response = client.post(
            url,
            json={
                "action": "remove_content",
                "content_type": kind,
                "content_id": str(target),
            },
        )
        assert response.status_code == 200, response.text

    removed = "[Removed after a safety review]"
    assert fetch(factory, select(Post))[0].body == removed
    assert fetch(factory, select(Comment))[0].body == removed
    assert fetch(factory, select(Message))[0].content == removed
    photos = {p.user_id: p.photos for p in fetch(factory, select(Profile))}
    # The same picture on another profile goes too; a different one stays.
    assert photos == {author.id: [], other.id: ["https://example.com/two.jpg"]}

    case = only_case(factory)
    assert case.subject_user_id == author.id
    kept = {item["type"]: item for item in case.snapshot["removed"]}
    assert kept["post"]["body"] == "B"
    assert kept["comment"]["body"] == "C"
    assert kept["message"]["body"] == "M"
    assert kept["photos"]["photos"][str(other.id)] == [photo]


def test_removing_twice_keeps_the_first_original(client, factory, signed_in, operator):
    author = make_user("a@example.com")
    board = Board(id=uuid.uuid4(), name="General", description="", slug="general-x")
    seed(author, board, db_session_factory=factory)
    post = Post(
        id=uuid.uuid4(), board_id=board.id, author_id=author.id, title="T", body="B"
    )
    seed(post, db_session_factory=factory)
    client.post(REMOVAL, json=GOOD_REQUEST)
    signed_in(operator)
    for _ in range(2):
        client.post(
            f"{CASES}/{only_case(factory).id}/actions",
            json={
                "action": "remove_content",
                "content_type": "post",
                "content_id": str(post.id),
            },
        )
    assert len(only_case(factory).snapshot["removed"]) == 1


def test_search_finds_members_and_public_posts(client, factory, signed_in, operator):
    author = make_user("a@example.com", "Findable Person")
    board = Board(id=uuid.uuid4(), name="General", description="", slug="general-x")
    seed(author, board, db_session_factory=factory)
    seed(
        Post(
            id=uuid.uuid4(),
            board_id=board.id,
            author_id=author.id,
            title="Odd title",
            body="B",
        ),
        db_session_factory=factory,
    )
    signed_in(operator)
    found = client.get(f"{CASES}/search", params={"q": "findable"}).json()
    assert [m["display_name"] for m in found["members"]] == ["Findable Person"]
    found = client.get(f"{CASES}/search", params={"q": "odd title"}).json()
    assert [p["title"] for p in found["content"]] == ["Odd title"]
    # A percent sign is text to look for, not a wildcard.
    assert client.get(f"{CASES}/search", params={"q": "%%"}).json()["content"] == []


def test_closing_a_case_shows_the_outcome_to_the_requester(
    client, factory, signed_in, operator
):
    number = client.post(REMOVAL, json=GOOD_REQUEST).json()["request_number"]
    signed_in(operator)
    url = f"{CASES}/{only_case(factory).id}/actions"
    assert client.post(url, json={"action": "close"}).status_code == 422
    done = client.post(url, json={"action": "close", "outcome": "removed"})
    assert done.status_code == 200, done.text
    body = client.get(f"{REMOVAL}/{number}").json()
    assert (body["status"], body["outcome"]) == ("closed", "removed")
    assert client.get(CASES).json() == []
    assert len(client.get(f"{CASES}?status=closed").json()) == 1
    assert [a["action"] for a in only_case(factory).actions] == ["close"]


def test_outside_report_is_recorded_and_held_for_a_year(
    client, factory, signed_in, operator
):
    client.post(REMOVAL, json=GOOD_REQUEST)
    signed_in(operator)
    response = client.post(
        f"{CASES}/{only_case(factory).id}/actions",
        json={"action": "record_ncmec_report", "report_number": "12345"},
    )
    assert response.status_code == 200, response.text
    case = only_case(factory)
    assert case.ncmec_report_number == "12345"
    left = utc(case.hold_until) - datetime.now(timezone.utc)
    assert timedelta(days=364) < left <= timedelta(days=366)


# ── A hidden account cannot come back by itself ──


def test_beta_sign_in_does_not_reopen_a_hidden_account(client, factory, monkeypatch):
    from app.routers.auth import _beta_identity, _normalize_beta_code

    settings = get_settings()
    monkeypatch.setattr(settings, "beta_access_enabled", True)
    monkeypatch.setattr(settings, "beta_access_codes", "HOUSE-CODE-1")
    code = _normalize_beta_code("HOUSE-CODE-1")
    email, _, _ = _beta_identity(code, settings.jwt_secret)
    user = make_user(email)
    user.is_active = False
    seed(user, db_session_factory=factory)
    seed(
        SafetyCase(
            number="YA-HIDDENACCOUNT",
            kind="user_report",
            category="other",
            subject_user_id=user.id,
            account_hidden=True,
        ),
        db_session_factory=factory,
    )
    response = client.post("/api/v1/auth/beta-access", json={"code": "HOUSE-CODE-1"})
    assert response.status_code == 403, response.text
    assert fetch(factory, select(User))[0].is_active is False


# ── Account deletion and records ──


def purge(factory, monkeypatch):
    from app import scheduler

    monkeypatch.setattr(scheduler, "SessionLocal", factory)
    asyncio.run(scheduler.purge_deleted_accounts())


@pytest.mark.parametrize(
    ("fields", "kept"),
    [
        ({"category": "minor_safety"}, True),
        ({"category": "minor_safety", "status": "closed"}, False),
        ({"category": "other"}, False),
        ({"category": "other", "status": "closed", "hold_days": 5}, True),
        ({"category": "other", "status": "closed", "hold_days": -5}, False),
    ],
)
def test_deletion_waits_while_records_must_be_kept(factory, monkeypatch, fields, kept):
    now = datetime.now(timezone.utc)
    hold_days = fields.pop("hold_days", None)
    user = make_user("gone@example.com")
    seed(user, db_session_factory=factory)
    seed(
        DataPrivacyLog(
            id=uuid.uuid4(),
            user_id=user.id,
            action="delete_requested",
            status="pending",
            scheduled_for=now - timedelta(days=1),
        ),
        SafetyCase(
            number="YA-HOLD",
            kind="user_report",
            subject_user_id=user.id,
            hold_until=now + timedelta(days=hold_days) if hold_days else None,
            **fields,
        ),
        db_session_factory=factory,
    )
    purge(factory, monkeypatch)
    assert bool(fetch(factory, select(User))) is kept
    assert fetch(factory, select(DataPrivacyLog))[0].status == (
        "pending" if kept else "completed"
    )
    # The case itself never goes with the account.
    assert only_case(factory).subject_user_id == user.id


# ── Alerts ──


@pytest.fixture()
def alerts(factory, monkeypatch):
    sent = []
    monkeypatch.setattr(safety_alerts, "SessionLocal", factory)
    monkeypatch.setattr(safety_alerts, "_smtp_is_configured", lambda _s: True)
    monkeypatch.setattr(
        safety_alerts, "_deliver_email", lambda message, _s: sent.append(message)
    )
    monkeypatch.setattr(safety_alerts, "_next_try", 0.0)
    monkeypatch.setattr(safety_alerts, "last_result", "not run yet")
    return sent


def run_alerts():
    return asyncio.run(safety_alerts.send_safety_alerts())


def test_new_case_is_emailed_once_without_personal_details(client, factory, alerts):
    client.post(REMOVAL, json=GOOD_REQUEST)
    assert run_alerts() == 1
    assert run_alerts() == 0
    assert safety_alerts.last_result == "ok"
    text = alerts[0].get_body(("plain",)).get_content()
    assert only_case(factory).number in text
    assert "Pat Example" not in alerts[0].as_string()
    assert "Orlando" not in alerts[0].as_string()


def test_a_request_still_open_after_a_day_is_emailed_again(client, factory, alerts):
    client.post(REMOVAL, json=GOOD_REQUEST)
    run_alerts()

    async def age():
        async with factory() as session:
            case = (await session.scalars(select(SafetyCase))).one()
            case.due_at = datetime.now(timezone.utc) + timedelta(hours=20)
            await session.commit()

    asyncio.run(age())
    assert run_alerts() == 1
    assert run_alerts() == 0
    assert "REMINDER" in alerts[1]["Subject"]


def test_child_safety_comes_first(client, factory, signed_in, operator, alerts):
    client.post(REMOVAL, json=GOOD_REQUEST)
    client.post(REMOVAL, json={**GOOD_REQUEST, "under_18": True})
    assert run_alerts() == 2
    assert "CHILD SAFETY" in alerts[0]["Subject"]
    signed_in(operator)
    listed = [case["category"] for case in client.get(CASES).json()]
    assert listed == ["minor_safety", "intimate_image"]


def test_failed_alert_is_tried_again_and_shown_on_health(client, alerts, monkeypatch):
    def fail(_message, _settings):
        raise OSError("no")

    client.post(REMOVAL, json=GOOD_REQUEST)
    monkeypatch.setattr(safety_alerts, "_deliver_email", fail)
    assert run_alerts() == 0
    assert client.get("/api/v1/health").json()["safetyAlerts"] == (
        "1 waiting, failed: OSError"
    )
    monkeypatch.setattr(safety_alerts, "_deliver_email", lambda *_: None)
    assert run_alerts() == 0  # waits first
    monkeypatch.setattr(safety_alerts, "_next_try", 0.0)
    assert run_alerts() == 1


def test_phone_alert_counts_when_email_is_off(client, factory, alerts, monkeypatch):
    async def phone(*, message, settings):
        assert "Pat Example" not in message
        return True

    client.post(REMOVAL, json=GOOD_REQUEST)
    monkeypatch.setattr(safety_alerts, "_smtp_is_configured", lambda _s: False)
    monkeypatch.setattr(safety_alerts, "_send_telegram_support_alert", phone)
    assert run_alerts() == 1
    assert only_case(factory).alerted_at is not None


def test_no_channel_leaves_the_case_waiting(client, factory, alerts, monkeypatch):
    client.post(REMOVAL, json=GOOD_REQUEST)
    monkeypatch.setattr(safety_alerts, "_smtp_is_configured", lambda _s: False)
    assert run_alerts() == 0
    assert safety_alerts.last_result == "1 waiting, no alert channel is set up"
    assert only_case(factory).alerted_at is None


# ── File uploads ──


def test_uploads_are_closed_unless_switched_on(client, factory, signed_in, monkeypatch):
    member = make_user("m@example.com")
    seed(member, db_session_factory=factory)
    signed_in(member)
    monkeypatch.setattr(get_settings(), "uploads_enabled", False)
    response = client.post(
        "/api/v1/uploads/", files={"file": ("a.txt", b"hello", "text/plain")}
    )
    assert response.status_code == 503
