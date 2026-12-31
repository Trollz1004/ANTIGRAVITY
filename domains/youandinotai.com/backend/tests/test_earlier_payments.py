"""Members who paid earlier get their payment found, and Square notices are read.

Runs against the local stand-in in ``tests/fake_square.py``. Nothing here
reaches the real Square, and the buyers are made-up people.
"""

from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from sqlalchemy import update

from app import checkout_sessions
from app.models import User
from app.routers import webhooks
from tests.conftest import generate_square_signature
from tests.test_checkout_once import (
    _old_style_paid_link,
    _pass_liveness,
    _seed_event,
    _status,
    env,  # noqa: F401
)

NOTICE_URL = "https://api.example.test/api/v1/webhooks/square-payment"


async def _earlier_buyer(env, handle, *, days, liveness_status="passed"):  # noqa: F811
    """A member who joined and paid $1 ``days`` ago, with no checkout on record."""
    then = datetime.now(timezone.utc) - timedelta(days=days)
    user_id, headers = await env.make_user(handle)
    async with env.factory() as session:
        await session.execute(
            update(User).where(User.id == user_id).values(created_at=then)
        )
        await session.commit()
    question = await _seed_event(
        env,
        user_id=user_id,
        challenge_type="liveness",
        status=liveness_status,
        amount_cents=100,
        created_at=then,
        completed_at=then,
    )
    paid = await _old_style_paid_link(
        env,
        user_id=user_id,
        email=f"{handle}@youandinotai-test.com",
        tier="bot_shield",
        bound_event=question,
    )
    paid["payment"]["created_at"] = (then + timedelta(hours=1)).strftime(
        "%Y-%m-%dT%H:%M:%S.%fZ"
    )
    return user_id, headers


@pytest.mark.parametrize("days", [12, 104, 300])
async def test_an_earlier_payment_is_found_and_one_new_question_gives_the_badge(
    env, days  # noqa: F811
):
    user_id, headers = await _earlier_buyer(env, f"fake.earlier.{days}", days=days)

    assert (await _status(env, headers))["bot_shield_paid"] is True

    links_before = env.fake.stats["payment_links_created"]
    answer = await _pass_liveness(env, headers)
    assert answer["checkout_url"] is None
    after = await _status(env, headers)
    assert after["verified"] is True
    assert env.fake.stats["payment_links_created"] == links_before
    assert await env.completed_payment_rows(user_id) == 1


async def test_a_payer_whose_question_never_finished_still_sees_the_payment(
    env,  # noqa: F811
):
    _user_id, headers = await _earlier_buyer(
        env, "fake.earlier.unfinished", days=20, liveness_status="failed"
    )

    status = await _status(env, headers)

    assert status["bot_shield_paid"] is True
    assert status["verified"] is False


async def test_a_member_who_never_started_makes_no_call_to_square(env):  # noqa: F811
    _user_id, headers = await env.make_user("fake.never.started")

    assert (await _status(env, headers))["bot_shield_paid"] is False
    assert env.fake.calls == []


async def test_another_members_earlier_payment_counts_for_nobody_else(
    env,  # noqa: F811
):
    await _earlier_buyer(env, "fake.earlier.payer", days=100)
    user_id, headers = await env.make_user("fake.earlier.other")
    await _seed_event(
        env,
        user_id=user_id,
        challenge_type="liveness",
        status="passed",
        amount_cents=100,
    )

    assert (await _status(env, headers))["bot_shield_paid"] is False


async def test_a_refunded_earlier_payment_is_not_found(env):  # noqa: F811
    _user_id, headers = await _earlier_buyer(env, "fake.earlier.refund", days=60)
    for payment in env.fake.payments.values():
        payment["refunded_money"] = {"amount": 100, "currency": "USD"}

    assert (await _status(env, headers))["bot_shield_paid"] is False


def test_the_lookup_starts_when_the_member_joined():
    now = datetime(2026, 12, 31, tzinfo=timezone.utc)
    early = SimpleNamespace(created_at=now - timedelta(days=200))
    recent = SimpleNamespace(created_at=now - timedelta(days=2))

    assert checkout_sessions.lookup_begins(early, now=now) < early.created_at
    assert checkout_sessions.lookup_begins(recent, now=now) == now - timedelta(days=30)


# ── Square's notices ────────────────────────────────────────────────────────


def _settings(**changes):
    values = {
        "square_payment_webhook_signature_key": "payment-key",
        "square_payment_webhook_notification_url": NOTICE_URL,
        "square_webhook_signature_key": "shared-key",
        "square_webhook_notification_url": "",
    }
    values.update(changes)
    return SimpleNamespace(**values)


def _check(*, signed_key, signed_url, request_url, settings=None):
    payload = json.dumps({"event_id": "evt"}).encode()
    webhooks.check_square_payment_notice(
        payload,
        generate_square_signature(payload, signed_key, signed_url),
        settings=settings or _settings(),
        request_url=request_url,
    )


@pytest.mark.parametrize("key", ["payment-key", "shared-key"])
def test_a_notice_signed_with_either_configured_key_is_read(key):
    _check(signed_key=key, signed_url=NOTICE_URL, request_url=NOTICE_URL)


def test_a_notice_sent_to_the_short_address_is_read_behind_the_tunnel():
    _check(
        signed_key="payment-key",
        signed_url="https://api.example.test/api/v1/webhooks/square",
        request_url="http://api.example.test/api/v1/webhooks/square",
    )


@pytest.mark.parametrize("key", ["", "another-key"])
def test_a_notice_signed_with_any_other_key_is_refused(key):
    with pytest.raises(HTTPException) as refused:
        _check(signed_key=key, signed_url=NOTICE_URL, request_url=NOTICE_URL)
    assert refused.value.status_code == 400


def test_no_key_on_file_refuses_every_notice():
    blank = _settings(
        square_payment_webhook_signature_key=" ", square_webhook_signature_key=""
    )
    with pytest.raises(HTTPException) as refused:
        _check(
            signed_key="", signed_url=NOTICE_URL, request_url=NOTICE_URL, settings=blank
        )
    assert refused.value.status_code == 503
