"""One payment link per checkout, and a payment found without the webhook.

These tests drive the real API routes against the local fake Square in
``tests/fake_square.py``, which keeps Square's documented rules: the same
idempotency key returns the same link and order, and an order is paid once.
Nothing here reaches the real Square. Test buyers are made-up people.
"""

from __future__ import annotations

import asyncio
import json
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.auth import create_access_token
from app.config import get_settings
from app.database import Base, get_db
from app.main import app
from app.models import RevenueAllocation, User, VerificationEvent
from app.payment_truth import (
    build_account_bound_checkout_request,
    build_bot_shield_checkout_request,
    build_checkout_reference,
)
from app.routers import verify as verify_mod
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
