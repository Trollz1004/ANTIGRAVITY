"""Plans and the $1 stay right when events repeat, overlap or arrive late.

Runs the real API routes against the local fake Square. Test members are made up.
"""

from __future__ import annotations

from datetime import datetime, timezone

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.config import get_settings
from app.models import User
from app.routers import webhooks as webhooks_mod
from tests.test_checkout_once import (  # noqa: F401
    _buy_plan,
    _cash_app_link,
    _founder_link,
    _link_id,
    _pass_liveness,
    _signed_webhook,
    _status,
    env,
)


def _refund_event(payment_id: str, cents: int, event_id: str) -> dict:
    return {
        "event_id": event_id,
        "type": "refund.updated",
        "data": {
            "object": {
                "refund": {
                    "id": f"R-{event_id}",
                    "payment_id": payment_id,
                    "status": "COMPLETED",
                    "amount_money": {"amount": cents, "currency": "USD"},
                }
            }
        },
    }


def _payment_event(payment: dict, event_id: str) -> dict:
    return {
        "event_id": event_id,
        "type": "payment.updated",
        "data": {"object": {"payment": payment}},
    }


def _utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _days_left(user: User) -> float:
    left = _utc(user.subscription_expires_at) - datetime.now(timezone.utc)
    return left.total_seconds() / 86400


async def _dollar_buyer(house, handle: str):
    user_id, headers = await house.make_user(handle)
    submitted = await _pass_liveness(house, headers, f"key-{handle}")
    dollar = house.fake.pay_link(_link_id(submitted["checkout_url"]))
    done = await house.api.post("/api/v1/verify/confirm", headers=headers)
    assert done.status_code == 200, done.text
    return user_id, headers, dollar


# ── plans ───────────────────────────────────────────────────────────────────


@pytest.mark.parametrize("tier", ["founding_member", "3_month", "12_month", "royalty"])
async def test_a_fully_refunded_plan_ends(env, tier):  # noqa: F811
    user_id, headers = await env.make_user("fake.plan.refund")
    paid = await _buy_plan(env, headers, tier)

    answer = await _signed_webhook(
        env, _refund_event(paid["id"], paid["amount_money"]["amount"], "evt-full")
    )

    assert answer.status_code == 200, answer.text
    assert (await env.user(user_id)).subscription_active is False


async def test_a_payment_update_with_the_full_amount_refunded_ends_the_plan(
    env,  # noqa: F811
):
    user_id, headers = await env.make_user("fake.plan.refund.update")
    paid = await _buy_plan(env, headers, "12_month")
    update = {**paid, "refunded_money": paid["amount_money"]}

    await _signed_webhook(env, _payment_event(update, "evt-update-full"))

    assert (await env.user(user_id)).subscription_active is False


async def test_a_partial_refund_leaves_the_plan_running(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.plan.partial")
    paid = await _buy_plan(env, headers, "12_month")
    update = {**paid, "refunded_money": {"amount": 500, "currency": "USD"}}

    await _signed_webhook(env, _refund_event(paid["id"], 500, "evt-part-1"))
    await _signed_webhook(env, _payment_event(update, "evt-part-2"))

    member = await env.user(user_id)
    assert member.subscription_active is True
    assert member.subscription_tier == "12_month"


async def test_two_part_refunds_that_add_up_end_the_plan(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.plan.two.parts")
    paid = await _buy_plan(env, headers, "12_month")
    whole = {**paid, "refunded_money": paid["amount_money"]}

    await _signed_webhook(env, _refund_event(paid["id"], 5000, "evt-half-1"))
    assert (await env.user(user_id)).subscription_active is True

    # Each refund event carries its own part; the payment event has the sum.
    await _signed_webhook(env, _payment_event(whole, "evt-halves-sum"))
    await _signed_webhook(env, _refund_event(paid["id"], 4999, "evt-half-2"))

    assert (await env.user(user_id)).subscription_active is False


async def test_refunding_one_of_two_plans_leaves_the_other(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.two.plans")
    await _buy_plan(env, headers, "3_month")
    long_plan = await _buy_plan(env, headers, "12_month")

    await _signed_webhook(env, _refund_event(long_plan["id"], 9999, "evt-one-of-two"))

    member = await env.user(user_id)
    assert member.subscription_active is True
    assert member.subscription_tier == "3_month"
    assert 89 < _days_left(member) < 91


async def test_a_shorter_plan_adds_its_time_to_the_longer_one(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.long.then.short")
    await _buy_plan(env, headers, "12_month")
    link = await _founder_link(env, headers, "3_month", "key-short-plan")
    env.fake.pay_link(_link_id(link.json()["checkout_url"]))

    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm", json={"tier": "3_month"}, headers=headers
    )

    assert confirmed.json()["paid"] is True, "the buyer is told the payment arrived"
    member = await env.user(user_id)
    assert member.subscription_tier == "12_month"
    assert 454 < _days_left(member) < 456


async def test_a_royalty_member_is_not_sold_a_smaller_plan(env):  # noqa: F811
    _user_id, headers = await env.make_user("fake.royalty.first")
    await _buy_plan(env, headers, "royalty")
    made = env.fake.stats["payment_links_created"]

    for tier in ("founding_member", "3_month", "12_month"):
        assert (await _founder_link(env, headers, tier)).status_code == 409
        assert (await _cash_app_link(env, headers, tier)).status_code == 409

    assert env.fake.stats["payment_links_created"] == made


async def test_an_open_smaller_checkout_does_not_replace_royalty(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.royalty.open")
    link = await _founder_link(env, headers, "3_month", "key-open-small")
    await _buy_plan(env, headers, "royalty")
    small = env.fake.pay_link(_link_id(link.json()["checkout_url"]))

    await _signed_webhook(env, _payment_event(small, "evt-late-small"))

    member = await env.user(user_id)
    assert member.subscription_tier == "royalty"
    assert member.subscription_active is True
    assert member.subscription_expires_at is None


async def test_a_late_payment_event_for_a_refunded_payment_gives_nothing(
    env,  # noqa: F811
):
    user_id, headers = await env.make_user("fake.late.event")
    link = await _founder_link(env, headers, "12_month", "key-late-event")
    paid = dict(env.fake.pay_link(_link_id(link.json()["checkout_url"])))
    env.fake.payments[paid["id"]]["refunded_money"] = dict(paid["amount_money"])

    await _signed_webhook(env, _refund_event(paid["id"], 9999, "evt-early-refund"))
    late = await _signed_webhook(env, _payment_event(paid, "evt-late-payment"))

    assert late.status_code == 200, late.text
    assert (await env.user(user_id)).subscription_active is False


async def test_a_member_is_not_offered_an_untracked_way_to_pay_while_square_is_away(
    env, monkeypatch  # noqa: F811
):
    _user_id, headers = await env.make_user("fake.cashapp.away")
    monkeypatch.setattr(get_settings(), "cashapp_cashtag", "$example")
    env.fake.fail_next_creates = 1

    answer = await _cash_app_link(env, headers, "12_month", "key-away")

    assert answer.status_code == 503, answer.text
    assert "charged" not in answer.text, "an earlier link may have been paid"


async def test_an_event_without_the_member_is_completed_by_the_next_one(
    env,  # noqa: F811
):
    user_id, headers = await env.make_user("fake.event.no.member")
    link = await _founder_link(env, headers, "3_month", "key-no-member")
    paid = env.fake.pay_link(_link_id(link.json()["checkout_url"]))
    bare = {k: paid[k] for k in ("id", "status", "amount_money")}

    await _signed_webhook(env, _payment_event(bare, "evt-bare"))
    assert (await env.user(user_id)).subscription_active is False
    await _signed_webhook(env, _payment_event(paid, "evt-whole"))
    await _signed_webhook(env, _payment_event(paid, "evt-whole-again"))
    member = await env.user(user_id)
    assert member.subscription_tier == "3_month"
    assert 89 < _days_left(member) < 91

    await _signed_webhook(env, _refund_event(paid["id"], 9999, "evt-whole-back"))
    assert (await env.user(user_id)).subscription_active is False


async def test_a_refund_does_not_start_an_ended_plan_again(env):  # noqa: F811
    user_id, headers = await env.make_user("fake.ended.plan")
    await _buy_plan(env, headers, "3_month")
    long_plan = await _buy_plan(env, headers, "12_month")
    async with env.factory() as session:
        (await session.get(User, user_id)).subscription_active = False
        await session.commit()

    await _signed_webhook(env, _refund_event(long_plan["id"], 9999, "evt-ended"))

    assert (await env.user(user_id)).subscription_active is False


async def test_a_royalty_member_is_told_that_an_open_checkout_was_paid(
    env,  # noqa: F811
):
    _user_id, headers = await env.make_user("fake.royalty.told")
    link = await _founder_link(env, headers, "founding_member", "key-told")
    await _buy_plan(env, headers, "royalty")
    env.fake.pay_link(_link_id(link.json()["checkout_url"]))

    confirmed = await env.api.post(
        "/api/v1/billing/checkout/confirm",
        json={"tier": "founding_member"},
        headers=headers,
    )

    assert confirmed.json()["paid"] is True


# ── the $1 ──────────────────────────────────────────────────────────────────


async def test_refunding_a_second_dollar_keeps_the_first(env):  # noqa: F811
    user_id, headers, dollar = await _dollar_buyer(env, "fake.two.dollars")
    async with env.factory() as session:
        first = await session.scalar(
            select(webhooks_mod.VerificationEvent).where(
                webhooks_mod.VerificationEvent.square_payment_id == dollar["id"]
            )
        )
        session.add(
            webhooks_mod.VerificationEvent(
                user_id=user_id,
                challenge_type="payment",
                status="completed",
                amount_cents=100,
                square_payment_id="FAKESECONDDOLLAR",
                challenge_token=first.challenge_token,
            )
        )
        await session.commit()

    await _signed_webhook(env, _refund_event("FAKESECONDDOLLAR", 100, "evt-second"))
    status = await _status(env, headers)
    assert status["bot_shield_paid"] is True
    assert status["verified"] is True

    env.fake.payments[dollar["id"]]["refunded_money"] = dollar["amount_money"]
    await _signed_webhook(env, _refund_event(dollar["id"], 100, "evt-first"))
    assert (await env.user(user_id)).bot_shield_verified is False


async def test_the_dollar_is_recorded_when_the_welcome_mail_fails(
    env, monkeypatch  # noqa: F811
):
    async def broken(**_kwargs):
        raise OSError("mail server away")

    monkeypatch.setattr(webhooks_mod, "send_welcome_email", broken)
    user_id, _headers, _dollar = await _dollar_buyer(env, "fake.mail.down")

    assert await env.dollar_rows(user_id) == 1
    assert (await env.user(user_id)).bot_shield_verified is True


async def test_an_event_that_could_not_be_saved_is_not_called_a_duplicate(
    env, monkeypatch  # noqa: F811
):
    async def refuse(*_args, **_kwargs):
        raise IntegrityError("insert", {}, Exception("not saved"))

    monkeypatch.setattr(webhooks_mod, "create_webhook_event", refuse)

    answer = await _signed_webhook(
        env, _payment_event({"id": "FAKEPAY", "status": "COMPLETED"}, "evt-unsaved")
    )

    assert answer.status_code == 503, "Square sends the event again later"


# ── records ─────────────────────────────────────────────────────────────────
