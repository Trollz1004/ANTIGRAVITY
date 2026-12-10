"""One payment link per checkout, and a payment found without the webhook.

These tests drive the real API routes against the local fake Square in
``tests/fake_square.py``, which keeps Square's documented rules: the same
idempotency key returns the same link and order, and an order is paid once.
Nothing here reaches the real Square. Test buyers are made-up people.
"""

from __future__ import annotations

import asyncio
import json
import time
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import httpx
import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app import checkout_sessions
from app.auth import create_access_token
from app.config import get_settings
from app.database import Base, get_db
from app.main import app
from app.models import CheckoutSession, RevenueAllocation, User, VerificationEvent
from app.payment_truth import (
    build_account_bound_checkout_request,
    build_bot_shield_checkout_request,
    build_checkout_reference,
    build_checkout_reference_note,
)
from app.routers import verify as verify_mod
from app.verification_service import has_completed_payment
from tests.conftest import generate_square_signature
from tests.fake_square import FakeSquare

FAKE_SQUARE_BASE = "http://fake-square.test"
FAKE_LOCATION = "FAKELOCATION1"


@dataclass
class CheckoutEnv:
    api: httpx.AsyncClient
    square: httpx.AsyncClient
    fake: FakeSquare
    factory: async_sessionmaker

    async def make_user(self, handle: str) -> tuple[uuid.UUID, dict[str, str]]:
        now = datetime.now(timezone.utc)
        user = User(
            id=uuid.uuid4(),
            email=f"{handle}@youandinotai-test.com",
            password_hash="not-a-real-hash",
            display_name="Fake Buyer",
            created_at=now,
            updated_at=now,
        )
        async with self.factory() as session:
            session.add(user)
            await session.commit()
        return user.id, {"Authorization": f"Bearer {create_access_token(str(user.id))}"}

    async def scalar(self, stmt):
        async with self.factory() as session:
            return await session.scalar(stmt)

    async def user(self, user_id: uuid.UUID) -> User:
        async with self.factory() as session:
            return await session.scalar(select(User).where(User.id == user_id))

    async def completed_payment_rows(self, user_id: uuid.UUID) -> int:
        return await self.scalar(
            select(func.count())
            .select_from(VerificationEvent)
            .where(VerificationEvent.user_id == user_id)
            .where(VerificationEvent.challenge_type == "payment")
            .where(VerificationEvent.status == "completed")
        )

    async def allocations(self, user_id: uuid.UUID) -> int:
        return await self.scalar(
            select(func.count())
            .select_from(RevenueAllocation)
            .where(RevenueAllocation.user_id == user_id)
        )

    async def dollar_rows(self, user_id: uuid.UUID) -> int:
        """Completed $1 Bot-Shield payment rows."""
        return await self.scalar(
            select(func.count())
            .select_from(VerificationEvent)
            .where(VerificationEvent.user_id == user_id)
            .where(VerificationEvent.challenge_type == "payment")
            .where(VerificationEvent.status == "completed")
            .where(VerificationEvent.amount_cents == 100)
        )

    async def sessions(self, user_id: uuid.UUID, flow: str) -> list[CheckoutSession]:
        async with self.factory() as session:
            rows = await session.scalars(
                select(CheckoutSession)
                .where(CheckoutSession.user_id == user_id)
                .where(CheckoutSession.flow == flow)
                .order_by(CheckoutSession.created_at)
            )
            return list(rows.all())

    async def age_open_session(
        self, user_id: uuid.UUID, flow: str, *, hours: float, **changes
    ) -> None:
        """Make the member's open checkout for ``flow`` look ``hours`` old."""
        async with self.factory() as session:
            row = await session.scalar(
                select(CheckoutSession)
                .where(CheckoutSession.user_id == user_id)
                .where(CheckoutSession.flow == flow)
                .where(CheckoutSession.open_slot == "open")
            )
            assert row is not None
            row.created_at = datetime.now(timezone.utc) - timedelta(hours=hours)
            for name, value in changes.items():
                setattr(row, name, value)
            await session.commit()

    def order_of(self, checkout_url: str) -> str:
        return self.fake.links[_link_id(checkout_url)]["order_id"]

    def order_reads(self, order_id: str, since: int) -> int:
        """RetrieveOrder calls for ``order_id`` after the first ``since`` calls."""
        return sum(
            1
            for call in self.fake.calls[since:]
            if call == ("GET", f"/v2/orders/{order_id}")
        )


@pytest.fixture
async def env(monkeypatch, tmp_path):
    # A file database gives every request its own connection, like production.
    engine = create_async_engine(
        f"sqlite+aiosqlite:///{(tmp_path / 'checkout.db').as_posix()}"
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    factory = async_sessionmaker(engine, expire_on_commit=False)

    async def override_get_db():
        async with factory() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db

    settings = get_settings()
    monkeypatch.setattr(settings, "square_access_token", "fake-square-token")
    monkeypatch.setattr(settings, "square_location_id", FAKE_LOCATION)
    monkeypatch.setattr(settings, "square_api_base_url", FAKE_SQUARE_BASE)

    fake = FakeSquare(public_base_url=FAKE_SQUARE_BASE)
    square_transport = httpx.ASGITransport(app=fake.app)
    real_async_client = httpx.AsyncClient

    def routed_async_client(*args, **kwargs):
        if str(kwargs.get("base_url") or "").rstrip("/") == FAKE_SQUARE_BASE:
            kwargs["transport"] = square_transport
        return real_async_client(*args, **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", routed_async_client)
    monkeypatch.setattr(verify_mod, "MIN_SOLVE_TIME_SECONDS", 0)
    monkeypatch.setattr(
        verify_mod, "_generate_math_challenge", lambda: ("What is 12 + 7?", "19")
    )
    from app.rate_limit_redis import reset_test_rate_limits

    reset_test_rate_limits()

    api = real_async_client(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    )
    square = real_async_client(
        transport=square_transport,
        base_url=FAKE_SQUARE_BASE,
        headers={"Authorization": "Bearer fake-square-token"},
    )
    try:
        yield CheckoutEnv(api=api, square=square, fake=fake, factory=factory)
    finally:
        await api.aclose()
        await square.aclose()
        app.dependency_overrides.pop(get_db, None)
        await engine.dispose()


def _link_id(checkout_url: str) -> str:
    return checkout_url.rstrip("/").rsplit("/", 1)[-1]


async def _pass_liveness(
    env: CheckoutEnv, headers: dict[str, str], key: str | None = None
) -> dict:
    challenge = await env.api.post("/api/v1/verify/challenge", headers=headers)
    assert challenge.status_code == 200, challenge.text
    body = {"challenge_id": challenge.json()["challenge_id"], "answer": "19"}
    if key:
        body["checkout_key"] = key
    submitted = await env.api.post("/api/v1/verify/submit", json=body, headers=headers)
    assert submitted.status_code == 200, submitted.text
    return submitted.json()


async def _founder_link(
    env: CheckoutEnv, headers: dict[str, str], tier: str, key: str | None = None
) -> httpx.Response:
    body: dict[str, str] = {"tier": tier}
    if key:
        body["idempotency_key"] = key
    return await env.api.post(
        "/api/v1/billing/checkout-link", json=body, headers=headers
    )


async def _cash_app_link(
    env: CheckoutEnv, headers: dict[str, str], tier: str, key: str | None = None
) -> httpx.Response:
    body: dict[str, str] = {"tier": tier}
    if key:
        body["idempotency_key"] = key
    return await env.api.post(
        "/api/v1/billing/cashapp/checkout", json=body, headers=headers
    )


async def _old_style_paid_link(
    env: CheckoutEnv,
    *,
    user_id: uuid.UUID,
    email: str,
    tier: str,
    bound_event: VerificationEvent,
) -> dict:
    """A link made the way the code before this change made it, then paid."""
    settings = get_settings()
    checkout_ref = build_checkout_reference(
        user_id=user_id,
        event_id=bound_event.id,
        tier=tier,
        secret=settings.jwt_secret,
    )
    if tier == "bot_shield":
        request_body = build_bot_shield_checkout_request(
            app_url="https://youandinotai.com",
            location_id=FAKE_LOCATION,
            buyer_email=email,
            checkout_ref=checkout_ref,
        )
    else:
        request_body = build_account_bound_checkout_request(
            app_url="https://youandinotai.com",
            location_id=FAKE_LOCATION,
            buyer_email=email,
            checkout_ref=checkout_ref,
            tier=tier,
            redirect_path=f"/app/profile?checkout=success&tier={tier}",
        )
    created = await env.square.post(
        "/v2/online-checkout/payment-links", json=request_body
    )
    assert created.status_code == 200, created.text
    link = created.json()["payment_link"]
    payment = env.fake.pay_link(link["id"])
    assert payment is not None
    return {"link": link, "payment": payment}


async def _seed_event(env: CheckoutEnv, **fields) -> VerificationEvent:
    event = VerificationEvent(id=uuid.uuid4(), **fields)
    async with env.factory() as session:
        session.add(event)
        await session.commit()
    return event


async def _signed_webhook(env: CheckoutEnv, body: dict) -> httpx.Response:
    """Deliver a Square webhook to the API with a valid signature."""
    settings = get_settings()
    payload = json.dumps(body).encode()
    signature = generate_square_signature(
        payload,
        settings.square_payment_webhook_signature_key,
        settings.square_payment_webhook_notification_url,
    )
    return await env.api.post(
        "/api/v1/webhooks/square-payment",
        content=payload,
        headers={
            "content-type": "application/json",
            "x-square-hmacsha256-signature": signature,
        },
    )


async def _buy_plan(env: CheckoutEnv, headers: dict[str, str], tier: str) -> dict:
    """Open a founder plan's checkout, pay it once at the fake Square, come back."""
    link = await _founder_link(env, headers, tier, f"key-{tier}-plan-buy")
    assert link.status_code == 200, link.text
    payment = env.fake.pay_link(_link_id(link.json()["checkout_url"]))
    assert payment is not None
    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm", json={"tier": tier}, headers=headers
    )
    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["paid"] is True
    return payment


async def _status(env: CheckoutEnv, headers: dict[str, str]) -> dict:
    response = await env.api.get("/api/v1/verify/status", headers=headers)
    assert response.status_code == 200, response.text
    return response.json()


# ── one link per checkout ───────────────────────────────────────────────────


async def test_double_submit_and_reload_on_a_founder_plan_make_one_square_link(env):
    user_id, headers = await env.make_user("fake.founder.double")
    key = "browser-key-founder-1"

    first, second, reload = [
        await _founder_link(env, headers, "founding_member", key) for _ in range(3)
    ]

    assert [r.status_code for r in (first, second, reload)] == [200, 200, 200]
    urls = {r.json()["checkout_url"] for r in (first, second, reload)}
    assert len(urls) == 1
    assert env.fake.stats["payment_links_created"] == 1


async def test_server_dedupes_when_the_browser_sends_no_key(env):
    _user_id, headers = await env.make_user("fake.founder.nokey")

    first = await _founder_link(env, headers, "3_month")
    second = await _founder_link(env, headers, "3_month")

    assert first.status_code == second.status_code == 200
    assert first.json()["checkout_url"] == second.json()["checkout_url"]
    assert env.fake.stats["payment_links_created"] == 1


async def test_a_retry_after_a_square_hiccup_sends_square_the_same_key(env):
    _user_id, headers = await env.make_user("fake.founder.retry")
    env.fake.fail_next_creates = 1

    failed = await _founder_link(env, headers, "12_month", "browser-key-retry")
    retried = await _founder_link(env, headers, "12_month", "browser-key-retry")

    assert failed.status_code == 503
    assert retried.status_code == 200, retried.text
    assert len(env.fake.create_keys) == 2
    assert env.fake.create_keys[0] == env.fake.create_keys[1]
    assert env.fake.stats["payment_links_created"] == 1


async def test_concurrent_requests_cannot_race_into_two_links(env):
    _user_id, headers = await env.make_user("fake.founder.race")
    env.fake.create_delay_seconds = 0.2

    responses = await asyncio.gather(
        *(_founder_link(env, headers, "founding_member") for _ in range(3))
    )

    assert [r.status_code for r in responses] == [200, 200, 200]
    assert len({r.json()["checkout_url"] for r in responses}) == 1
    assert env.fake.stats["payment_links_created"] == 1


async def test_two_api_processes_racing_still_share_one_link(env, monkeypatch):
    """Each request gets its own in-process lock, as if two servers answered.

    The database allows one open checkout per member and plan, and every
    retry sends Square the stored key and body, so Square answers both with
    the same link.
    """
    from app import checkout_sessions

    monkeypatch.setattr(checkout_sessions, "_flow_lock", lambda *_: asyncio.Lock())
    _user_id, headers = await env.make_user("fake.founder.twoproc")
    env.fake.create_delay_seconds = 0.2

    responses = await asyncio.gather(
        _founder_link(env, headers, "royalty", "key-a"),
        _founder_link(env, headers, "royalty", "key-b"),
    )

    assert [r.status_code for r in responses] == [200, 200]
    assert responses[0].json()["checkout_url"] == responses[1].json()["checkout_url"]
    assert env.fake.stats["payment_links_created"] == 1


async def test_the_cash_app_rail_shares_the_one_square_link_for_a_plan(env):
    _user_id, headers = await env.make_user("fake.founder.cashapp")

    first = await _cash_app_link(env, headers, "founding_member", "key-cashapp-1")
    second = await _cash_app_link(env, headers, "founding_member", "key-cashapp-1")
    square_rail = await _founder_link(env, headers, "founding_member", "key-cashapp-1")

    assert [r.status_code for r in (first, second, square_rail)] == [200, 200, 200]
    assert len({r.json()["checkout_url"] for r in (first, second, square_rail)}) == 1
    assert env.fake.stats["payment_links_created"] == 1


async def test_the_cash_app_rail_tells_a_member_who_already_paid(env):
    _user_id, headers = await env.make_user("fake.founder.cashapp.paid")
    first = await _founder_link(env, headers, "12_month", "key-cashapp-paid")
    assert env.fake.pay_link(_link_id(first.json()["checkout_url"])) is not None

    again = await _cash_app_link(env, headers, "12_month", "key-cashapp-paid")

    assert again.status_code == 409, again.text
    assert "already paid" in again.json()["detail"].lower()
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_created"] == 1
    assert stats["payments_created"] == 1


async def test_bot_shield_double_submit_reuses_one_link(env):
    _user_id, headers = await env.make_user("fake.botshield.double")

    results = [await _pass_liveness(env, headers, "bot-shield-key") for _ in range(3)]

    urls = {result["checkout_url"] for result in results}
    assert len(urls) == 1 and None not in urls
    assert env.fake.stats["payment_links_created"] == 1


# ── finding a payment without the webhook ──────────────────────────────────


async def test_confirm_finds_the_payment_at_square_when_the_webhook_never_arrives(env):
    user_id, headers = await env.make_user("fake.botshield.nowebhook")
    submitted = await _pass_liveness(env, headers, "bot-shield-key")
    assert env.fake.pay_link(_link_id(submitted["checkout_url"])) is not None

    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["verified"] is True
    assert await env.completed_payment_rows(user_id) == 1
    assert await env.allocations(user_id) == 1
    assert (await env.user(user_id)).bot_shield_verified is True


async def test_two_clicks_and_a_reload_make_exactly_one_payment(env):
    user_id, headers = await env.make_user("fake.botshield.proof")

    first_click = await _pass_liveness(env, headers, "bot-shield-key-proof")
    second_click = await _pass_liveness(env, headers, "bot-shield-key-proof")
    assert second_click["checkout_url"] == first_click["checkout_url"]

    link_id = _link_id(first_click["checkout_url"])
    assert env.fake.pay_link(link_id) is not None

    after_reload = await env.api.post("/api/v1/verify/confirm", headers=headers)
    assert after_reload.status_code == 200, after_reload.text
    status_after = await env.api.get("/api/v1/verify/status", headers=headers)
    assert status_after.json()["verified"] is True
    assert status_after.json()["bot_shield_paid"] is True
    assert env.fake.pay_link(link_id) is None  # Square refuses a second payment

    stats = env.fake.stats_snapshot()
    assert stats["payment_links_created"] == 1
    assert stats["payments_created"] == 1
    assert await env.completed_payment_rows(user_id) == 1
    assert await env.allocations(user_id) == 1


async def test_reload_after_paying_a_founder_plan_shows_already_paid(env):
    user_id, headers = await env.make_user("fake.founder.reload")
    first = await _founder_link(env, headers, "founding_member", "key-paid")
    assert env.fake.pay_link(_link_id(first.json()["checkout_url"])) is not None

    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "founding_member"},
        headers=headers,
    )
    reloaded = await _founder_link(env, headers, "founding_member", "key-paid")

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["paid"] is True
    assert reloaded.status_code == 409, reloaded.text
    assert "already paid" in reloaded.json()["detail"].lower()
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_created"] == 1
    assert stats["payments_created"] == 1
    buyer = await env.user(user_id)
    assert buyer.subscription_active is True
    assert buyer.subscription_tier == "founding_member"
    assert await env.allocations(user_id) == 1


async def test_a_buyer_who_paid_an_old_link_is_found_by_asking_square(env):
    user_id, headers = await env.make_user("fake.botshield.oldlink")
    now = datetime.now(timezone.utc)
    liveness = await _seed_event(
        env,
        user_id=user_id,
        challenge_type="liveness",
        status="passed",
        amount_cents=100,
        completed_at=now,
    )
    await _old_style_paid_link(
        env,
        user_id=user_id,
        email="fake.botshield.oldlink@youandinotai-test.com",
        tier="bot_shield",
        bound_event=liveness,
    )

    status_resp = await env.api.get("/api/v1/verify/status", headers=headers)

    assert status_resp.status_code == 200, status_resp.text
    assert status_resp.json()["bot_shield_paid"] is True
    assert status_resp.json()["verified"] is True
    assert await env.completed_payment_rows(user_id) == 1
    assert env.fake.stats["payment_links_created"] == 1  # only the old link


async def test_an_order_id_on_the_return_counts_only_after_square_confirms_it(env):
    user_id, headers = await env.make_user("fake.founder.hint")
    pending = await _seed_event(
        env, user_id=user_id, challenge_type="payment", status="pending"
    )
    paid = await _old_style_paid_link(
        env,
        user_id=user_id,
        email="fake.founder.hint@youandinotai-test.com",
        tier="3_month",
        bound_event=pending,
    )

    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "3_month", "order_id": paid["link"]["order_id"]},
        headers=headers,
    )

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["paid"] is True
    assert env.fake.stats["retrieve_order_calls"] >= 1
    buyer = await env.user(user_id)
    assert buyer.subscription_tier == "3_month"
    assert buyer.subscription_active is True


async def test_someone_elses_order_id_on_the_return_marks_nobody_paid(env):
    payer_id, _payer_headers = await env.make_user("fake.founder.payer")
    other_id, other_headers = await env.make_user("fake.founder.other")
    pending = await _seed_event(
        env, user_id=payer_id, challenge_type="payment", status="pending"
    )
    paid = await _old_style_paid_link(
        env,
        user_id=payer_id,
        email="fake.founder.payer@youandinotai-test.com",
        tier="12_month",
        bound_event=pending,
    )

    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "12_month", "order_id": paid["link"]["order_id"]},
        headers=other_headers,
    )

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["paid"] is False
    other = await env.user(other_id)
    assert other.subscription_active is False
    assert await env.allocations(other_id) == 0


async def test_a_late_webhook_after_the_lookup_does_not_count_twice(env):
    user_id, headers = await env.make_user("fake.founder.late")
    first = await _founder_link(env, headers, "3_month", "key-late")
    payment = env.fake.pay_link(_link_id(first.json()["checkout_url"]))
    assert payment is not None
    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm", json={"tier": "3_month"}, headers=headers
    )
    assert confirmed.status_code == 200 and confirmed.json()["paid"] is True
    expires_before = (await env.user(user_id)).subscription_expires_at

    settings = get_settings()
    payload = json.dumps(
        {
            "event_id": "evt-late-webhook-1",
            "type": "payment.updated",
            "data": {"object": {"payment": payment}},
        }
    ).encode()
    signature = generate_square_signature(
        payload,
        settings.square_payment_webhook_signature_key,
        settings.square_payment_webhook_notification_url,
    )
    await asyncio.sleep(0.01)
    late = await env.api.post(
        "/api/v1/webhooks/square-payment",
        content=payload,
        headers={
            "content-type": "application/json",
            "x-square-hmacsha256-signature": signature,
        },
    )

    assert late.status_code == 200, late.text
    assert await env.allocations(user_id) == 1
    assert (await env.user(user_id)).subscription_expires_at == expires_before


# ── guards ─────────────────────────────────────────────────────────────────


def test_no_test_can_reach_a_real_square_host(_no_real_square):
    """The conftest guard stops a request to Square before it leaves the machine."""
    from tests.conftest import SquareNetworkBlocked

    with pytest.raises(SquareNetworkBlocked):
        httpx.Client().get("https://connect.squareup.com/v2/locations")
    with pytest.raises(SquareNetworkBlocked):
        httpx.Client().get("https://connect.squareupsandbox.com/v2/locations")

    assert _no_real_square == [
        "GET connect.squareup.com/v2/locations",
        "GET connect.squareupsandbox.com/v2/locations",
    ]
    _no_real_square.clear()  # the two blocked calls above were this test's point


def test_tests_never_write_to_the_live_api_log():
    """The default log file is the live API's own log on the T5500.

    Every test client runs the app's startup, which opens that file when its
    folder exists, so a test run would append its lines to the live log and
    take part in its rotation. Tests keep disk logging off.
    """
    from app.logging_config import resolve_log_file

    assert resolve_log_file() is None


async def test_a_refunded_payment_at_square_is_not_counted_as_paid(env):
    user_id, headers = await env.make_user("fake.botshield.refunded")
    liveness = await _seed_event(
        env,
        user_id=user_id,
        challenge_type="liveness",
        status="passed",
        amount_cents=100,
        completed_at=datetime.now(timezone.utc) - timedelta(minutes=5),
    )
    paid = await _old_style_paid_link(
        env,
        user_id=user_id,
        email="fake.botshield.refunded@youandinotai-test.com",
        tier="bot_shield",
        bound_event=liveness,
    )
    env.fake.payments[paid["payment"]["id"]]["refunded_money"] = {
        "amount": 100,
        "currency": "USD",
    }

    status_resp = await env.api.get("/api/v1/verify/status", headers=headers)

    assert status_resp.status_code == 200, status_resp.text
    assert status_resp.json()["bot_shield_paid"] is False
    assert await env.completed_payment_rows(user_id) == 0


# ── only the $1 counts toward the badge ────────────────────────────────────


async def test_a_plan_only_buyer_is_asked_for_the_dollar_and_the_question_alone_gives_no_badge(
    env,
):
    """The Verify page draws from these two answers.

    ``bot_shield_paid`` decides between "You already paid." and the start
    card, and the submit answer's ``checkout_url`` is the "Pay $1 Bot-Shield"
    button.
    """
    user_id, headers = await env.make_user("fake.planonly")
    await _buy_plan(env, headers, "founding_member")

    before = await _status(env, headers)
    submitted = await _pass_liveness(env, headers, "bot-shield-key-planonly")
    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)
    after = await _status(env, headers)

    assert before["bot_shield_paid"] is False
    assert before["subscription_active"] is True
    assert submitted["passed"] is True
    assert submitted["checkout_url"], "the $1 pay step is shown"
    assert submitted["message"] == (
        "Liveness verified! Complete the $1 Bot-Shield payment to earn your badge."
    )
    assert confirmed.status_code == 402, confirmed.text
    assert after["bot_shield_paid"] is False
    assert after["verified"] is False
    assert after["tier"] == "unverified"
    assert (await env.user(user_id)).bot_shield_verified is False
    assert await env.dollar_rows(user_id) == 0


async def test_a_dollar_buyer_gets_the_badge_as_before(env):
    user_id, headers = await env.make_user("fake.dollar.only")
    submitted = await _pass_liveness(env, headers, "bot-shield-key-dollar")
    assert env.fake.pay_link(_link_id(submitted["checkout_url"])) is not None

    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)
    status = await _status(env, headers)

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["verified"] is True
    assert confirmed.json()["tier"] == "gold"
    assert status["bot_shield_paid"] is True
    assert status["verified"] is True
    assert status["subscription_active"] is False
    assert await env.dollar_rows(user_id) == 1


async def test_a_buyer_who_paid_a_plan_and_the_dollar_has_both(env):
    user_id, headers = await env.make_user("fake.both")
    await _buy_plan(env, headers, "12_month")

    submitted = await _pass_liveness(env, headers, "bot-shield-key-both")
    assert submitted["checkout_url"], "the plan did not stand in for the $1"
    assert env.fake.pay_link(_link_id(submitted["checkout_url"])) is not None
    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)
    status = await _status(env, headers)

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["tier"] == "platinum"
    assert status["bot_shield_paid"] is True
    assert status["subscription_active"] is True
    assert status["verified"] is True
    assert status["tier"] == "platinum"
    assert await env.dollar_rows(user_id) == 1
    assert await env.allocations(user_id) == 2


async def test_a_refunded_dollar_is_not_covered_up_by_a_plan_payment(env):
    user_id, headers = await env.make_user("fake.refund.plan")
    submitted = await _pass_liveness(env, headers, "bot-shield-key-refund")
    dollar = env.fake.pay_link(_link_id(submitted["checkout_url"]))
    assert dollar is not None
    assert (
        await env.api.post("/api/v1/verify/confirm", headers=headers)
    ).status_code == 200
    await _buy_plan(env, headers, "founding_member")
    env.fake.payments[dollar["id"]]["refunded_money"] = {
        "amount": 100,
        "currency": "USD",
    }

    refund = await _signed_webhook(
        env,
        {
            "event_id": "evt-refund-dollar-1",
            "type": "refund.updated",
            "data": {
                "object": {
                    "refund": {
                        "id": "FAKEREFUND1",
                        "payment_id": dollar["id"],
                        "status": "COMPLETED",
                    }
                }
            },
        },
    )
    status = await _status(env, headers)

    assert refund.status_code == 200, refund.text
    assert status["bot_shield_paid"] is False
    assert status["verified"] is False
    assert status["subscription_active"] is True


async def test_a_member_who_holds_the_badge_from_a_plan_payment_keeps_it(env):
    """Before this change a plan payment counted as the $1. Nothing takes back
    a badge it gave: status and confirm still say verified, without asking
    Square."""
    user_id, headers = await env.make_user("fake.kept.badge")
    now = datetime.now(timezone.utc)
    async with env.factory() as session:
        member = await session.scalar(select(User).where(User.id == user_id))
        member.bot_shield_verified = True
        member.subscription_tier = "founding_member"
        member.subscription_active = True
        await session.commit()
    await _seed_event(
        env,
        user_id=user_id,
        challenge_type="liveness",
        status="passed",
        amount_cents=100,
        completed_at=now - timedelta(days=30),
    )
    await _seed_event(
        env,
        user_id=user_id,
        challenge_type="payment",
        status="completed",
        amount_cents=1499,
        square_payment_id="FAKEPAYPLANONLY",
        completed_at=now - timedelta(days=30),
    )

    status = await _status(env, headers)
    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)

    assert status["verified"] is True
    assert status["tier"] == "platinum"
    assert status["bot_shield_paid"] is False
    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["verified"] is True
    assert (await env.user(user_id)).bot_shield_verified is True
    assert env.fake.calls == []


@pytest.mark.parametrize(
    ("handle", "amount_cents", "token", "counts"),
    [
        ("dollar", 100, None, True),
        ("no-amount", None, None, True),
        ("beta-code", 0, "beta_access", True),
        ("founding-member", 1499, None, False),
        ("three-month", 3999, None, False),
        ("twelve-month", 9999, None, False),
        ("royalty", 250_000, None, False),
        ("zero-without-beta-code", 0, None, False),
    ],
)
async def test_which_completed_payment_rows_count_as_the_dollar(
    env, handle, amount_cents, token, counts
):
    user_id, _headers = await env.make_user(f"fake.row.{handle}")
    await _seed_event(
        env,
        user_id=user_id,
        challenge_type="payment",
        challenge_token=token,
        status="completed",
        amount_cents=amount_cents,
        completed_at=datetime.now(timezone.utc),
    )

    async with env.factory() as session:
        assert await has_completed_payment(session, user_id) is counts


async def test_a_plan_checkouts_payment_row_carries_the_plan_price_from_the_start(
    env,
):
    """So the row can never pass for the $1, pending or completed."""
    user_id, headers = await env.make_user("fake.plan.row")
    link = await _founder_link(env, headers, "12_month", "key-plan-row")
    assert link.status_code == 200, link.text

    async def plan_rows() -> list[tuple[str, int | None]]:
        async with env.factory() as session:
            rows = await session.scalars(
                select(VerificationEvent)
                .where(VerificationEvent.user_id == user_id)
                .where(VerificationEvent.challenge_type == "payment")
            )
            return [(row.status, row.amount_cents) for row in rows.all()]

    pending = await plan_rows()
    assert env.fake.pay_link(_link_id(link.json()["checkout_url"])) is not None
    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm", json={"tier": "12_month"}, headers=headers
    )
    completed = await plan_rows()

    assert pending == [("pending", 9999)]
    assert confirmed.json()["paid"] is True
    assert completed == [("completed", 9999)]
    async with env.factory() as session:
        assert await has_completed_payment(session, user_id) is False


async def test_an_older_payment_row_without_an_amount_still_gives_the_badge(env):
    user_id, headers = await env.make_user("fake.legacy.row")
    await _seed_event(
        env,
        user_id=user_id,
        challenge_type="payment",
        status="completed",
        completed_at=datetime.now(timezone.utc) - timedelta(hours=1),
    )

    submitted = await _pass_liveness(env, headers, "bot-shield-key-legacy")

    assert submitted["checkout_url"] is None
    assert (await env.user(user_id)).bot_shield_verified is True
    assert env.fake.stats["payment_links_created"] == 0


# ── no second payable link ─────────────────────────────────────────────────


async def test_a_day_old_unpaid_link_is_deleted_at_square_before_a_new_one_is_made(
    env,
):
    user_id, headers = await env.make_user("fake.stale.deleted")
    first = await _founder_link(env, headers, "3_month", "key-stale-deleted")
    old_url = first.json()["checkout_url"]
    old_order = env.order_of(old_url)
    await env.age_open_session(user_id, "3_month", hours=25)

    second = await _founder_link(env, headers, "3_month", "key-stale-deleted")

    assert second.status_code == 200, second.text
    new_url = second.json()["checkout_url"]
    assert new_url != old_url
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_deleted"] == 1
    assert stats["payment_links_created"] == 2
    assert env.fake.orders[old_order]["state"] == "CANCELED"
    # The old link cannot be paid, not even from a page left open.
    assert env.fake.pay_link(_link_id(old_url)) is None
    assert (await env.square.get(f"/checkout/{_link_id(old_url)}")).status_code == 410
    assert (
        await env.square.post(f"/checkout/{_link_id(old_url)}/pay")
    ).status_code == 410
    sessions = await env.sessions(user_id, "3_month")
    assert [s.open_slot for s in sessions] == [None, "open"]
    # The new link is paid once and counted once.
    assert env.fake.pay_link(_link_id(new_url)) is not None
    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm", json={"tier": "3_month"}, headers=headers
    )
    assert confirmed.json()["paid"] is True
    assert env.fake.stats["payments_created"] == 1
    assert await env.allocations(user_id) == 1


@pytest.mark.parametrize("delete_status", [400, 503])
async def test_a_stale_link_square_will_not_delete_is_handed_back_not_replaced(
    env, delete_status
):
    user_id, headers = await env.make_user(f"fake.stale.kept.{delete_status}")
    first = await _founder_link(env, headers, "12_month", "key-stale-kept")
    await env.age_open_session(user_id, "12_month", hours=30)
    env.fake.fail_next_deletes = 1
    env.fake.delete_failure_status = delete_status

    second = await _founder_link(env, headers, "12_month", "key-stale-kept")

    assert second.status_code == 200, second.text
    assert second.json()["checkout_url"] == first.json()["checkout_url"]
    stats = env.fake.stats_snapshot()
    assert stats["delete_link_calls"] == 1
    assert stats["payment_links_deleted"] == 0
    assert stats["payment_links_created"] == 1
    assert len(await env.sessions(user_id, "12_month")) == 1


async def test_a_link_too_old_to_attribute_is_not_handed_back_when_square_will_not_delete_it(
    env,
):
    user_id, headers = await env.make_user("fake.stale.tooold")
    first = await _founder_link(env, headers, "royalty", "key-stale-tooold")
    await env.age_open_session(user_id, "royalty", hours=49)
    env.fake.fail_next_deletes = 1

    refused = await _founder_link(env, headers, "royalty", "key-stale-tooold")
    retried = await _founder_link(env, headers, "royalty", "key-stale-tooold")

    assert refused.status_code == 503, refused.text
    assert "try again shortly" in refused.json()["detail"].lower()
    assert retried.status_code == 200, retried.text
    assert retried.json()["checkout_url"] != first.json()["checkout_url"]
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_deleted"] == 1
    assert stats["payment_links_created"] == 2
    assert env.fake.pay_link(_link_id(first.json()["checkout_url"])) is None


async def test_a_payment_that_lands_on_the_old_link_before_the_delete_is_found_once(
    env,
):
    """The buyer pays the day-old tab a moment before the API deletes it.

    The payment carries no signed reference here, so only the stored
    checkout and its Square order can say whose payment it is.
    """
    user_id, headers = await env.make_user("fake.stale.paid")
    first = await _founder_link(env, headers, "founding_member", "key-stale-paid")
    await env.age_open_session(user_id, "founding_member", hours=26)
    landed: list[dict] = []

    def pay_just_before_the_delete(link_id: str) -> None:
        payment = env.fake.pay_link(link_id)
        assert payment is not None
        payment["note"] = ""
        landed.append(payment)

    env.fake.before_delete = pay_just_before_the_delete

    again = await _founder_link(env, headers, "founding_member", "key-stale-paid")
    assert landed, "the API never asked Square to delete the day-old link"
    late_webhook = await _signed_webhook(
        env,
        {
            "event_id": "evt-stale-paid-late-1",
            "type": "payment.updated",
            "data": {"object": {"payment": landed[0]}},
        },
    )

    assert again.status_code == 409, again.text
    assert "already paid" in again.json()["detail"].lower()
    assert late_webhook.status_code == 200, late_webhook.text
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_created"] == 1
    assert stats["payments_created"] == 1
    buyer = await env.user(user_id)
    assert buyer.subscription_active is True
    assert buyer.subscription_tier == "founding_member"
    assert await env.allocations(user_id) == 1
    assert [s.status for s in await env.sessions(user_id, "founding_member")] == [
        "paid"
    ]
    assert first.json()["checkout_url"]


async def test_no_new_link_while_square_cannot_show_the_deleted_links_order(env):
    user_id, headers = await env.make_user("fake.stale.unknown")
    first = await _founder_link(env, headers, "12_month", "key-stale-unknown")
    await env.age_open_session(user_id, "12_month", hours=25)

    def order_unreadable_after_the_delete(_link_id_: str) -> None:
        env.fake.fail_next_order_reads = 1

    env.fake.before_delete = order_unreadable_after_the_delete
    waiting = await _founder_link(env, headers, "12_month", "key-stale-unknown")
    env.fake.before_delete = None
    sessions_while_waiting = await env.sessions(user_id, "12_month")
    retried = await _founder_link(env, headers, "12_month", "key-stale-unknown")

    assert waiting.status_code == 503, waiting.text
    assert [s.checkout_url for s in sessions_while_waiting] == [None]
    assert [s.open_slot for s in sessions_while_waiting] == ["open"]
    assert retried.status_code == 200, retried.text
    assert retried.json()["checkout_url"] != first.json()["checkout_url"]
    stats = env.fake.stats_snapshot()
    assert stats["payment_links_created"] == 2
    assert stats["payment_links_deleted"] == 1
    assert stats["delete_link_calls"] == 2  # the second one: already gone, 404


async def test_a_day_old_checkout_that_never_got_a_link_is_replaced_without_a_delete(
    env,
):
    user_id, headers = await env.make_user("fake.stale.nolink")
    env.fake.fail_next_creates = 1
    failed = await _founder_link(env, headers, "royalty", "key-stale-nolink")
    await env.age_open_session(user_id, "royalty", hours=25)

    retried = await _founder_link(env, headers, "royalty", "key-stale-nolink")

    assert failed.status_code == 503, failed.text
    assert retried.status_code == 200, retried.text
    stats = env.fake.stats_snapshot()
    assert stats["delete_link_calls"] == 0
    assert stats["payment_links_created"] == 1


async def test_a_stale_link_without_its_square_id_is_kept_until_it_is_too_old(env):
    user_id, headers = await env.make_user("fake.stale.noid")
    first = await _founder_link(env, headers, "3_month", "key-stale-noid")
    await env.age_open_session(
        user_id, "3_month", hours=25, square_payment_link_id=None
    )

    kept = await _founder_link(env, headers, "3_month", "key-stale-noid")
    await env.age_open_session(user_id, "3_month", hours=49)
    too_old = await _founder_link(env, headers, "3_month", "key-stale-noid")

    assert kept.status_code == 200, kept.text
    assert kept.json()["checkout_url"] == first.json()["checkout_url"]
    assert too_old.status_code == 503, too_old.text
    stats = env.fake.stats_snapshot()
    assert stats["delete_link_calls"] == 0
    assert stats["payment_links_created"] == 1


async def test_a_webhook_for_an_expired_reference_is_attributed_through_its_checkout(
    env,
):
    """A link older than the signed reference's 48 hours is paid; the webhook
    finds the member and the flow through the stored checkout's order."""
    user_id, headers = await env.make_user("fake.webhook.session")
    submitted = await _pass_liveness(env, headers, "bot-shield-key-webhook")
    payment = env.fake.pay_link(_link_id(submitted["checkout_url"]))
    assert payment is not None
    (session_row,) = await env.sessions(user_id, "bot_shield")
    payment["note"] = build_checkout_reference_note(
        "bot_shield",
        build_checkout_reference(
            user_id=user_id,
            event_id=session_row.verification_event_id,
            tier="bot_shield",
            secret=get_settings().jwt_secret,
            issued_at=int(time.time()) - 50 * 3600,
        ),
    )

    delivered = await _signed_webhook(
        env,
        {
            "event_id": "evt-expired-reference-1",
            "type": "payment.updated",
            "data": {"object": {"payment": payment}},
        },
    )

    assert delivered.status_code == 200, delivered.text
    assert await env.dollar_rows(user_id) == 1
    assert (await env.user(user_id)).bot_shield_verified is True


async def test_a_payment_without_its_reference_counts_through_the_members_own_checkout(
    env,
):
    user_id, headers = await env.make_user("fake.lookup.session")
    submitted = await _pass_liveness(env, headers, "bot-shield-key-lookup")
    payment = env.fake.pay_link(_link_id(submitted["checkout_url"]))
    assert payment is not None
    payment["note"] = ""

    confirmed = await env.api.post("/api/v1/verify/confirm", headers=headers)

    assert confirmed.status_code == 200, confirmed.text
    assert confirmed.json()["verified"] is True
    assert await env.dollar_rows(user_id) == 1
    assert await env.allocations(user_id) == 1


async def test_someone_elses_order_without_a_reference_marks_nobody_paid(env):
    payer_id, payer_headers = await env.make_user("fake.lookup.payer")
    _other_id, other_headers = await env.make_user("fake.lookup.other")
    payer_link = await _founder_link(env, payer_headers, "3_month", "key-payer")
    await _founder_link(env, other_headers, "3_month", "key-other")
    order_id = env.order_of(payer_link.json()["checkout_url"])
    payment = env.fake.pay_link(_link_id(payer_link.json()["checkout_url"]))
    assert payment is not None
    payment["note"] = ""

    other = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "3_month", "order_id": order_id, "transaction_id": order_id},
        headers=other_headers,
    )
    payer = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "3_month"},
        headers=payer_headers,
    )

    assert other.json()["paid"] is False
    assert payer.json()["paid"] is True
    assert await env.allocations(payer_id) == 1


async def test_delete_payment_link_needs_credentials_a_square_id_and_an_answer(
    monkeypatch,
):
    from app.square_checkout import delete_square_payment_link

    settings = SimpleNamespace(
        square_access_token="",
        square_location_id="FAKELOCATION1",
        square_api_base_url="http://fake-square-down.test",
        square_api_version="2026-01-22",
    )
    unconfigured = await delete_square_payment_link("FAKELINK1", settings=settings)
    settings.square_access_token = "fake-square-token"
    bad_id = await delete_square_payment_link("not/a/square-id", settings=settings)
    no_id = await delete_square_payment_link(None, settings=settings)

    def unreachable(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("Square did not answer", request=request)

    real_async_client = httpx.AsyncClient
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda *args, **kwargs: real_async_client(
            *args, **{**kwargs, "transport": httpx.MockTransport(unreachable)}
        ),
    )
    down = await delete_square_payment_link("FAKELINK1", settings=settings)

    assert (unconfigured.deleted, unconfigured.error) == (False, "unconfigured")
    assert (bad_id.deleted, bad_id.error) == (False, "rejected")
    assert (no_id.deleted, no_id.error) == (False, "rejected")
    assert (down.deleted, down.error) == (False, "transient")


# ── branches that had no test ──────────────────────────────────────────────


async def test_square_refusing_a_link_outright_closes_that_checkout_and_the_next_try_starts_fresh(
    env,
):
    user_id, headers = await env.make_user("fake.create.refused")
    env.fake.fail_next_creates = 1
    env.fake.create_failure_status = 400

    refused = await _founder_link(env, headers, "royalty", "key-create-refused")
    sessions_after_refusal = await env.sessions(user_id, "royalty")
    failed_events = await env.scalar(
        select(func.count())
        .select_from(VerificationEvent)
        .where(VerificationEvent.user_id == user_id)
        .where(VerificationEvent.challenge_type == "payment")
        .where(VerificationEvent.status == "failed")
    )
    retried = await _founder_link(env, headers, "royalty", "key-create-refused")

    assert refused.status_code == 503, refused.text
    assert "try again shortly" in refused.json()["detail"].lower()
    assert [(s.status, s.open_slot) for s in sessions_after_refusal] == [
        ("closed", None)
    ]
    assert failed_events == 1
    assert retried.status_code == 200, retried.text
    assert len(env.fake.create_keys) == 2
    assert env.fake.create_keys[0] != env.fake.create_keys[1]
    assert env.fake.stats["payment_links_created"] == 1


@pytest.mark.parametrize("flow", ["founding_member", "bot_shield"])
async def test_two_inserts_meeting_at_the_unique_constraint_share_the_winners_link(
    env, monkeypatch, flow
):
    """The second request does not see the first one's checkout yet, inserts
    its own, and meets the database's one-open-checkout rule."""
    user_id, headers = await env.make_user(f"fake.clash.{flow}")
    if flow == "bot_shield":
        first_url = (await _pass_liveness(env, headers, "key-clash"))["checkout_url"]
    else:
        first_url = (await _founder_link(env, headers, flow, "key-clash")).json()[
            "checkout_url"
        ]

    real_open_session = checkout_sessions._open_session
    hidden = {"left": 1}

    async def open_session_not_yet_visible(db, user_id_, flow_):
        if hidden["left"]:
            hidden["left"] -= 1
            return None
        return await real_open_session(db, user_id_, flow_)

    monkeypatch.setattr(
        checkout_sessions, "_open_session", open_session_not_yet_visible
    )
    if flow == "bot_shield":
        second_url = (await _pass_liveness(env, headers, "key-clash"))["checkout_url"]
    else:
        second = await _founder_link(env, headers, flow, "key-clash")
        assert second.status_code == 200, second.text
        second_url = second.json()["checkout_url"]

    assert hidden["left"] == 0
    assert second_url == first_url
    assert env.fake.stats["payment_links_created"] == 1
    assert len(await env.sessions(user_id, flow)) == 1
    pending_payment_events = await env.scalar(
        select(func.count())
        .select_from(VerificationEvent)
        .where(VerificationEvent.user_id == user_id)
        .where(VerificationEvent.challenge_type == "payment")
    )
    assert pending_payment_events == (1 if flow != "bot_shield" else 0)


async def test_submit_finds_the_dollar_at_square_and_gives_the_badge_without_a_new_link(
    env,
):
    user_id, headers = await env.make_user("fake.submit.paid")
    first = await _pass_liveness(env, headers, "key-submit-paid")
    assert env.fake.pay_link(_link_id(first["checkout_url"])) is not None

    again = await _pass_liveness(env, headers, "key-submit-paid")

    assert again["checkout_url"] is None
    assert again["message"] == (
        "Liveness verified! Your $1 Bot-Shield verification is complete."
    )
    assert (await env.user(user_id)).bot_shield_verified is True
    assert env.fake.stats["payment_links_created"] == 1
    assert await env.dollar_rows(user_id) == 1


async def test_submit_says_try_again_shortly_when_square_cannot_give_a_link(env):
    user_id, headers = await env.make_user("fake.submit.unavailable")
    env.fake.fail_next_creates = 1

    result = await _pass_liveness(env, headers, "key-submit-unavailable")

    assert result["passed"] is True
    assert result["checkout_url"] is None
    assert result["message"] == (
        "Liveness verified, but secure Square checkout is temporarily "
        "unavailable. Please try again shortly."
    )
    assert (await env.user(user_id)).bot_shield_verified is False


# ── one Square round per member and flow every few seconds ─────────────────


async def test_status_polls_inside_the_window_make_one_square_round(env):
    _user_id, headers = await env.make_user("fake.poll.status")
    submitted = await _pass_liveness(env, headers, "key-poll-status")
    order_id = env.order_of(submitted["checkout_url"])
    since = len(env.fake.calls)

    answers = [await _status(env, headers) for _ in range(3)]

    assert [a["bot_shield_paid"] for a in answers] == [False, False, False]
    assert env.order_reads(order_id, since) == 1


async def test_after_the_window_square_is_asked_again_and_a_payment_shows_at_once(
    env, monkeypatch
):
    clock = [5_000.0]
    monkeypatch.setattr(checkout_sessions, "_clock", lambda: clock[0], raising=False)
    window = getattr(checkout_sessions, "SQUARE_ROUND_MIN_INTERVAL_SECONDS", 5.0)
    _user_id, headers = await env.make_user("fake.poll.window")
    submitted = await _pass_liveness(env, headers, "key-poll-window")
    link_id = _link_id(submitted["checkout_url"])
    order_id = env.order_of(submitted["checkout_url"])
    since = len(env.fake.calls)

    first = await _status(env, headers)
    clock[0] += 1.0
    inside = await _status(env, headers)
    reads_inside_window = env.order_reads(order_id, since)
    clock[0] += window
    assert env.fake.pay_link(link_id) is not None
    after = await _status(env, headers)
    clock[0] += 1.0
    again = await _status(env, headers)

    assert (first["bot_shield_paid"], inside["bot_shield_paid"]) == (False, False)
    assert reads_inside_window == 1
    assert after["bot_shield_paid"] is True
    assert after["verified"] is True
    assert again["bot_shield_paid"] is True
    assert env.order_reads(order_id, since) == 2


async def test_plan_confirm_and_verify_confirm_with_return_ids_make_one_round_per_window(
    env,
):
    _user_id, headers = await env.make_user("fake.poll.confirm")
    plan = await _founder_link(env, headers, "3_month", "key-poll-plan")
    plan_order = env.order_of(plan.json()["checkout_url"])
    plan_hints = {
        "tier": "3_month",
        "order_id": plan_order,
        "transaction_id": plan_order,
    }
    plan_answers, plan_calls_after = [], []
    before_plan = len(env.fake.calls)
    for _ in range(3):
        plan_answers.append(
            await env.api.post(
                "/api/v1/billing/checkout/confirm", json=plan_hints, headers=headers
            )
        )
        plan_calls_after.append(len(env.fake.calls))

    submitted = await _pass_liveness(env, headers, "key-poll-dollar")
    dollar_order = env.order_of(submitted["checkout_url"])
    dollar_hints = {"order_id": dollar_order, "transaction_id": dollar_order}
    dollar_answers, dollar_calls_after = [], []
    before_dollar = len(env.fake.calls)
    for _ in range(3):
        dollar_answers.append(
            await env.api.post(
                "/api/v1/verify/confirm", json=dollar_hints, headers=headers
            )
        )
        dollar_calls_after.append(len(env.fake.calls))

    assert [a.json()["paid"] for a in plan_answers] == [False, False, False]
    assert [a.status_code for a in dollar_answers] == [402, 402, 402]
    # The first request asks Square; the two after it, inside the window, do not.
    assert plan_calls_after[0] > before_plan
    assert plan_calls_after[2] == plan_calls_after[0]
    assert dollar_calls_after[0] > before_dollar
    assert dollar_calls_after[2] == dollar_calls_after[0]


async def test_a_payment_the_webhook_records_shows_at_once_inside_the_window(env):
    user_id, headers = await env.make_user("fake.poll.webhook")
    submitted = await _pass_liveness(env, headers, "key-poll-webhook")
    first = await _status(env, headers)
    payment = env.fake.pay_link(_link_id(submitted["checkout_url"]))
    assert payment is not None
    delivered = await _signed_webhook(
        env,
        {
            "event_id": "evt-poll-webhook-1",
            "type": "payment.updated",
            "data": {"object": {"payment": payment}},
        },
    )
    since = len(env.fake.calls)

    after = await _status(env, headers)

    assert first["bot_shield_paid"] is False
    assert delivered.status_code == 200, delivered.text
    assert after["bot_shield_paid"] is True
    assert after["verified"] is True
    assert env.fake.calls[since:] == []
    assert await env.dollar_rows(user_id) == 1
