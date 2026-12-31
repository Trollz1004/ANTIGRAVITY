"""One Square payment link per checkout, and payments found without the webhook.

A checkout session is one Square payment link for one member and one flow:
the $1 Bot-Shield (``bot_shield``) or a founder plan (``founding_member``,
``3_month``, ``12_month``, ``royalty``).

Opening a checkout:

* The browser sends one key per tab and flow. The API stores it with the
  session and derives the Square idempotency key from the member, the flow,
  that key and the session id.
* A member holds at most one open session per flow. A second click, a double
  submit or a reload gets the stored link back, with or without a browser key.
* Two requests in this process wait on one lock per member and flow; two API
  processes meet at the database's unique constraint. Every retry sends Square
  the stored idempotency key and request body, so Square answers with the same
  link and order.
* A member never holds two payable links for one flow. A link is handed out
  for a day. After that the API deletes it at Square (DeletePaymentLink),
  reads its order once more, and only then makes a new one. If Square will
  not delete it, the old link is handed back while the webhook can still tie
  a payment on it to the member (the signed reference's 48 hours); after
  that the member is asked to try again shortly, and no new link is made.

Finding a payment:

* The API first trusts its own records.
* When they say unpaid, it asks Square: the orders behind the member's own
  sessions (RetrieveOrder, then GetPayment for each tender), then any order or
  payment id the browser brought back from Square's redirect, then the payments
  since the member joined at the location for links made before sessions existed
  (ListPayments). A payment counts only when Square says it is COMPLETED, the
  amount is the flow's price, nothing was refunded, and either its signed
  checkout reference names this member and flow or its Square order is one a
  checkout of this member's for this flow made. A query string alone never
  counts.
* The pages poll. Square is asked at most once every few seconds per member
  and flow; in between, the last "not paid yet" stands, and a payment already
  on record is answered at once.
* A payment found this way is recorded through the same code the Square
  webhook uses, under the event id ``square-lookup-<payment id>``, so a webhook
  that arrives later is recognised and nothing is counted twice.
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
import time
import uuid
import weakref
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import CheckoutSession, RevenueAllocation, User, VerificationEvent
from app.payment_truth import (
    BOT_SHIELD_CENTS,
    CHECKOUT_REF_MAX_AGE_SECONDS,
    FOUNDING_MEMBER_CENTS,
    ROYALTY_CARD_CENTS,
    THREE_MONTH_FOUNDER_CENTS,
    TWELVE_MONTH_FOUNDER_CENTS,
    build_account_bound_checkout_request,
    build_bot_shield_checkout_request,
    build_checkout_reference,
    extract_checkout_reference,
    parse_checkout_reference,
)
from app.square_checkout import (
    create_square_payment_link_details,
    delete_square_payment_link,
    get_square_payment,
    list_square_payments,
    retrieve_square_order,
)
from app.subscriptions import (
    PREPAID_SUBSCRIPTION_DURATIONS,
    user_has_active_subscription,
)
from app.verification_service import has_completed_payment
from app.webhook_event_store import webhook_event_exists

logger = logging.getLogger(__name__)

BOT_SHIELD_FLOW = "bot_shield"
FLOW_AMOUNT_CENTS: dict[str, int] = {
    BOT_SHIELD_FLOW: BOT_SHIELD_CENTS,
    "founding_member": FOUNDING_MEMBER_CENTS,
    "3_month": THREE_MONTH_FOUNDER_CENTS,
    "12_month": TWELVE_MONTH_FOUNDER_CENTS,
    "royalty": ROYALTY_CARD_CENTS,
}
PLAN_LABELS: dict[str, str] = {
    "founding_member": "Founding Member",
    "3_month": "3-Month Founder",
    "12_month": "12-Month Founder",
    "royalty": "Royalty Card",
}
# Why a link is handed out for one day: the Square webhook accepts the signed
# checkout reference in a link's note for 48 hours (CHECKOUT_REF_MAX_AGE_SECONDS),
# so a link at most a day old leaves the buyer at least a day to pay while the
# webhook can still read who paid.
OPEN_SESSION_MAX_AGE = timedelta(hours=24)
# A day-old link Square would not delete is handed back only while the webhook
# can still read its reference. Past that the member is asked to try again.
HAND_BACK_MAX_AGE = timedelta(seconds=CHECKOUT_REF_MAX_AGE_SECONDS)
SESSIONS_CHECKED_PER_LOOKUP = 5
LIST_LOOKUP_WINDOW = timedelta(days=30)
LIST_LOOKUP_MIN_INTERVAL_SECONDS = 60.0
# How often the polled routes (/verify/status, /verify/confirm and
# /billing/checkout/confirm) may ask Square about one member's payment for one
# flow. The pages poll every 3 seconds once the buyer is back from Square; with
# 5 seconds a polling page still hears from Square at least every other poll,
# within about 6 seconds of the payment, while extra tabs, reloads or a script
# polling hard still make one Square round per member and flow. Between rounds
# the last "not paid yet" stands; a payment already on record is answered at
# once. ListPayments keeps its own, longer limit above.
#
# Per process: these times live in this process's memory. The live API runs
# one uvicorn process, so every poll from one member meets the same record; a
# second process would keep its own and could ask Square once more per window.
SQUARE_ROUND_MIN_INTERVAL_SECONDS = 5.0
# Payment states after which an unpaid order will not become paid.
_SETTLED_PAYMENT_STATES = frozenset({"COMPLETED", "FAILED", "CANCELED"})
LOOKUP_EVENT_PREFIX = "square-lookup-"
LOOKUP_EVENT_SOURCE = "square-lookup"

_FLOW_LOCKS: weakref.WeakValueDictionary[tuple[str, str], asyncio.Lock] = (
    weakref.WeakValueDictionary()
)
_LAST_LIST_LOOKUP: dict[tuple[str, str], float] = {}
_LAST_SQUARE_ROUND: dict[tuple[str, str], float] = {}


class CheckoutAlreadyPaid(Exception):
    """The member already paid for this flow."""

    def __init__(self, flow: str) -> None:
        super().__init__(flow)
        self.flow = flow


class CheckoutUnavailable(Exception):
    """Square could not give a link. ``reason`` is the Square result kind."""

    def __init__(self, reason: str) -> None:
        super().__init__(reason)
        self.reason = reason


@dataclass(frozen=True)
class CheckoutLink:
    checkout_url: str
    session_id: uuid.UUID
    reused: bool


@dataclass(frozen=True)
class PaidCheckout:
    paid: bool
    source: str | None = None
    payment_id: str | None = None


@dataclass(frozen=True)
class ReturnHints:
    """Ids Square appended to the return address. Checked, never trusted."""

    order_id: str | None = None
    transaction_id: str | None = None


def already_paid_message(flow: str) -> str:
    if flow == BOT_SHIELD_FLOW:
        return "You already paid the $1 Bot-Shield. No new charge is needed."
    label = PLAN_LABELS.get(flow, "this")
    return f"You already paid for the {label} plan. It is active on your account."


def _flow_lock(user_id: uuid.UUID, flow: str) -> asyncio.Lock:
    key = (str(user_id), flow)
    lock = _FLOW_LOCKS.get(key)
    if lock is None:
        lock = asyncio.Lock()
        _FLOW_LOCKS[key] = lock
    return lock


def _clean_client_key(client_key: str | None) -> str | None:
    cleaned = str(client_key or "").strip()
    if not cleaned or len(cleaned) > 64:
        return None
    if not all(ch.isalnum() or ch in "-_" for ch in cleaned):
        return None
    return cleaned


def _square_idempotency_key(
    *, user_id: uuid.UUID, flow: str, client_key: str | None, session_id: uuid.UUID
) -> str:
    material = f"{user_id}|{flow}|{client_key or ''}|{session_id}"
    return "yai-" + hashlib.sha256(material.encode("utf-8")).hexdigest()[:40]


def _as_utc(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _money_cents(money: object) -> int:
    if not isinstance(money, dict):
        return 0
    try:
        return int(money.get("amount") or 0)
    except (TypeError, ValueError):
        return 0


def _payment_counts(payment: dict | None, *, expected_cents: int) -> bool:
    if not isinstance(payment, dict):
        return False
    if str(payment.get("status") or "").upper() != "COMPLETED":
        return False
    if _money_cents(payment.get("amount_money")) != expected_cents:
        return False
    return _money_cents(payment.get("refunded_money")) == 0


def _reference_names(
    payment: dict,
    order: dict | None,
    *,
    user_id: uuid.UUID,
    flow: str,
    settings: Any,
) -> bool:
    checkout_ref = extract_checkout_reference(
        str(payment.get("note") or ""),
        str(payment.get("reference_id") or ""),
        str((order or {}).get("reference_id") or ""),
    )
    data = parse_checkout_reference(
        checkout_ref, secret=settings.jwt_secret, max_age_seconds=0
    )
    return bool(data) and data["user_id"] == user_id and data["tier"] == flow


def _payment_belongs_to(
    payment: dict,
    order: dict | None,
    *,
    member_orders: set[str],
    user_id: uuid.UUID,
    flow: str,
    settings: Any,
) -> bool:
    """True when the payment is this member's, for this flow.

    Its signed checkout reference names them, or its Square order is one a
    checkout of theirs for this flow made. The reference can be missing or too
    old for the webhook; the order id comes from Square's own answer, never
    from the browser.
    """
    if _reference_names(payment, order, user_id=user_id, flow=flow, settings=settings):
        return True
    order_id = str(payment.get("order_id") or (order or {}).get("id") or "").strip()
    return bool(order_id) and order_id in member_orders


async def checkout_session_for_order(
    db: AsyncSession, order_id: str | None
) -> CheckoutSession | None:
    """The checkout whose Square payment link made ``order_id``."""
    cleaned = str(order_id or "").strip()
    if not cleaned:
        return None
    return await db.scalar(
        select(CheckoutSession)
        .where(CheckoutSession.square_order_id == cleaned)
        .order_by(CheckoutSession.created_at.desc())
        .limit(1)
    )


async def _paid_in_records(db: AsyncSession, user: User, flow: str) -> bool:
    if flow == BOT_SHIELD_FLOW:
        return await has_completed_payment(db, user.id)
    if not user_has_active_subscription(user):
        return False
    if str(user.subscription_tier or "") == flow:
        return True
    # Paid while a longer plan was running: its time was added to that plan.
    # A Royalty Card stays whatever is paid after it, so there any payment counts.
    paid = (
        select(RevenueAllocation.id)
        .where(RevenueAllocation.user_id == user.id)
        .where(RevenueAllocation.payment_tier == flow)
        .where(RevenueAllocation.status != "refunded")
    )
    if user.subscription_tier != "royalty":
        term = PREPAID_SUBSCRIPTION_DURATIONS.get(flow)
        if term is None:
            return False
        paid = paid.where(
            RevenueAllocation.created_at > datetime.now(timezone.utc) - term
        )
    return await db.scalar(paid.limit(1)) is not None


async def _payment_on_order(
    order_id: str | None,
    *,
    settings: Any,
    expected_cents: int,
) -> tuple[dict | None, dict | None, bool]:
    """The payment on a checkout's Square order that pays the flow, if any.

    The third value says whether Square showed the whole order. It is False
    when the order or one of its payments could not be read, or a payment is
    still in progress: then nobody can tell yet whether the order was paid.
    """
    order = await retrieve_square_order(order_id, settings=settings)
    if order is None:
        return None, None, False
    settled = True
    for tender in order.get("tenders") or []:
        if not isinstance(tender, dict):
            continue
        payment_id = tender.get("payment_id") or tender.get("id")
        payment = await get_square_payment(payment_id, settings=settings)
        if _payment_counts(payment, expected_cents=expected_cents):
            return payment, order, True
        state = str((payment or {}).get("status") or "").upper()
        if state not in _SETTLED_PAYMENT_STATES:
            settled = False
    return None, order, settled


async def _record_square_payment(
    db: AsyncSession,
    *,
    user: User,
    payment: dict,
    order: dict | None,
    settings: Any,
) -> None:
    """Record a payment Square confirmed, through the webhook's own code."""
    from app.routers.webhooks import _process_square_payment_event

    payment_id = str(payment.get("id") or "").strip()
    if not payment_id:
        return
    event_id = f"{LOOKUP_EVENT_PREFIX}{payment_id}"
    if await webhook_event_exists(db, event_id):
        return
    payload = {
        "event_id": event_id,
        "type": "payment.updated",
        "data": {"type": "payment", "id": payment_id, "object": {"payment": payment}},
    }
    try:
        await _process_square_payment_event(
            db,
            payload_json=payload,
            event_id=event_id,
            event_type="payment.updated",
            settings=settings,
            order_obj=order,
            reference_max_age_seconds=0,
            event_source=LOOKUP_EVENT_SOURCE,
        )
        await db.commit()
    except IntegrityError:
        # A webhook or a parallel lookup recorded the same payment first.
        await db.rollback()
        await db.refresh(user)
    logger.info(
        "Square payment found without the webhook: user=%s payment_id=%s",
        user.id,
        payment_id,
    )


def _clock() -> float:
    return time.monotonic()


def _due(
    last_asked: dict[tuple[str, str], float], key: tuple[str, str], interval: float
) -> bool:
    """True, and the time noted, when ``interval`` seconds passed since the last."""
    now = _clock()
    last = last_asked.get(key)
    if last is not None and now - last < interval:
        return False
    if len(last_asked) > 1000:
        cutoff = now - interval
        for stale in [k for k, v in last_asked.items() if v < cutoff]:
            last_asked.pop(stale, None)
    last_asked[key] = now
    return True


def _list_lookup_due(user_id: uuid.UUID, flow: str) -> bool:
    return _due(
        _LAST_LIST_LOOKUP, (str(user_id), flow), LIST_LOOKUP_MIN_INTERVAL_SECONDS
    )


def _square_round_due(user_id: uuid.UUID, flow: str) -> bool:
    """One Square round per member and flow per window (per process)."""
    return _due(
        _LAST_SQUARE_ROUND, (str(user_id), flow), SQUARE_ROUND_MIN_INTERVAL_SECONDS
    )


def lookup_begins(user: Any, *, now: datetime) -> datetime:
    """How far back to look for a member's payment: to when they joined.

    A payment can wait for months until its buyer opens the app again.
    """
    recent = now - LIST_LOOKUP_WINDOW
    joined = _as_utc(user.created_at)
    if joined is None:
        return recent
    return min(recent, joined - timedelta(days=1))


async def find_paid_checkout(
    db: AsyncSession,
    *,
    user: User,
    flow: str,
    settings: Any,
    hints: ReturnHints | None = None,
    limit_rounds: bool = False,
) -> PaidCheckout:
    """Decide whether the member paid for ``flow``: records first, then Square.

    With ``limit_rounds`` (the polled routes) Square is asked at most once per
    ``SQUARE_ROUND_MIN_INTERVAL_SECONDS`` for this member and flow, and in
    between the last "not paid yet" stands. The records are read on every
    call, so a payment already on record is never answered as unpaid.
    """
    if await _paid_in_records(db, user, flow):
        return PaidCheckout(paid=True, source="records")
    if not str(getattr(settings, "square_access_token", "") or "").strip():
        return PaidCheckout(paid=False)

    user_id = user.id
    if limit_rounds and not _square_round_due(user_id, flow):
        return PaidCheckout(paid=False)

    expected_cents = FLOW_AMOUNT_CENTS[flow]
    candidates: list[tuple[dict, dict | None]] = []

    member_sessions = (
        await db.scalars(
            select(CheckoutSession)
            .where(CheckoutSession.user_id == user_id)
            .where(CheckoutSession.flow == flow)
            .where(CheckoutSession.square_order_id.is_not(None))
            .order_by(CheckoutSession.created_at.desc())
        )
    ).all()
    member_orders = {row.square_order_id for row in member_sessions}
    unpaid_sessions = [row for row in member_sessions if row.status != "paid"]
    for session_row in unpaid_sessions[:SESSIONS_CHECKED_PER_LOOKUP]:
        payment, order, _settled = await _payment_on_order(
            session_row.square_order_id,
            settings=settings,
            expected_cents=expected_cents,
        )
        if payment is not None:
            candidates.append((payment, order))
            break

    if not candidates and hints is not None:
        for order_id in (hints.order_id, hints.transaction_id):
            if not order_id:
                continue
            payment, order, _settled = await _payment_on_order(
                order_id, settings=settings, expected_cents=expected_cents
            )
            if payment is not None:
                candidates.append((payment, order))
                break
        if not candidates and hints.transaction_id:
            payment = await get_square_payment(hints.transaction_id, settings=settings)
            if _payment_counts(payment, expected_cents=expected_cents):
                order = await retrieve_square_order(
                    payment.get("order_id"), settings=settings
                )
                candidates.append((payment, order))

    if not candidates and _list_lookup_due(user_id, flow):
        begin_time = lookup_begins(user, now=datetime.now(timezone.utc)).isoformat()
        for payment in await list_square_payments(
            settings=settings, begin_time=begin_time
        ):
            if _payment_counts(payment, expected_cents=expected_cents):
                candidates.append((payment, None))

    for payment, order in candidates:
        if not _payment_belongs_to(
            payment,
            order,
            member_orders=member_orders,
            user_id=user_id,
            flow=flow,
            settings=settings,
        ):
            continue
        await _record_square_payment(
            db, user=user, payment=payment, order=order, settings=settings
        )
        if await _paid_in_records(db, user, flow):
            return PaidCheckout(
                paid=True,
                source="square",
                payment_id=str(payment.get("id") or "") or None,
            )
    return PaidCheckout(paid=False)


async def confirm_paid_checkout(
    db: AsyncSession,
    *,
    user: User,
    flow: str,
    settings: Any,
    hints: ReturnHints | None = None,
) -> PaidCheckout:
    """``find_paid_checkout`` for the polled routes, under the checkout lock.

    The status and confirm routes poll; the lock keeps two polls from asking
    Square and recording the same payment at once, and Square is asked at
    most once per ``SQUARE_ROUND_MIN_INTERVAL_SECONDS`` for this member and
    flow.
    """
    if flow not in FLOW_AMOUNT_CENTS:
        raise ValueError(f"Unsupported checkout flow: {flow}")
    async with _flow_lock(user.id, flow):
        return await find_paid_checkout(
            db,
            user=user,
            flow=flow,
            settings=settings,
            hints=hints,
            limit_rounds=True,
        )


async def _open_session(
    db: AsyncSession, user_id: uuid.UUID, flow: str
) -> CheckoutSession | None:
    return await db.scalar(
        select(CheckoutSession)
        .where(CheckoutSession.user_id == user_id)
        .where(CheckoutSession.flow == flow)
        .where(CheckoutSession.open_slot == "open")
    )


async def _bound_event(
    db: AsyncSession, session_row: CheckoutSession
) -> VerificationEvent | None:
    if session_row.verification_event_id is None:
        return None
    return await db.scalar(
        select(VerificationEvent).where(
            VerificationEvent.id == session_row.verification_event_id
        )
    )


def _build_request_body(
    *,
    user: User,
    flow: str,
    event_id: uuid.UUID,
    idempotency_key: str,
    settings: Any,
) -> dict[str, object]:
    checkout_ref = build_checkout_reference(
        user_id=user.id,
        event_id=event_id,
        tier=flow,
        secret=settings.jwt_secret,
    )
    app_url = str(
        getattr(settings, "app_url", "https://youandinotai.com")
        or "https://youandinotai.com"
    )
    location_id = str(getattr(settings, "square_location_id", "") or "").strip()
    if flow == BOT_SHIELD_FLOW:
        body = build_bot_shield_checkout_request(
            app_url=app_url,
            location_id=location_id,
            buyer_email=user.email,
            checkout_ref=checkout_ref,
        )
    else:
        body = build_account_bound_checkout_request(
            app_url=app_url,
            location_id=location_id,
            buyer_email=user.email,
            checkout_ref=checkout_ref,
            tier=flow,
            redirect_path=f"/app/checkout/{flow}?status=success",
        )
    body["idempotency_key"] = idempotency_key
    return body


async def _create_session(
    db: AsyncSession,
    *,
    user: User,
    flow: str,
    client_key: str | None,
    settings: Any,
    bound_event: VerificationEvent | None,
) -> CheckoutSession | None:
    """Insert the open session. Returns None when another request won the slot."""
    user_id = user.id
    caller_event = bound_event
    if bound_event is None:
        bound_event = VerificationEvent(
            user_id=user_id,
            challenge_type="payment",
            status="pending",
            # The plan's price from the start, so this row can never pass for
            # the $1 Bot-Shield (see bot_shield_payment_clause).
            amount_cents=FLOW_AMOUNT_CENTS[flow],
        )
        db.add(bound_event)
        await db.flush()
    session_id = uuid.uuid4()
    idempotency_key = _square_idempotency_key(
        user_id=user_id, flow=flow, client_key=client_key, session_id=session_id
    )
    request_body = _build_request_body(
        user=user,
        flow=flow,
        event_id=bound_event.id,
        idempotency_key=idempotency_key,
        settings=settings,
    )
    if bound_event.challenge_type == "payment":
        note = str(request_body.get("payment_note") or "")
        bound_event.challenge_token = extract_checkout_reference(note)
    session_row = CheckoutSession(
        id=session_id,
        user_id=user_id,
        flow=flow,
        client_key=client_key,
        square_idempotency_key=idempotency_key,
        status="open",
        open_slot="open",
        verification_event_id=bound_event.id,
        request_body=request_body,
        amount_cents=FLOW_AMOUNT_CENTS[flow],
    )
    db.add(session_row)
    try:
        await db.commit()
    except IntegrityError:
        # The rollback expires loaded rows; reload the ones the caller still uses.
        await db.rollback()
        await db.refresh(user)
        if caller_event is not None:
            await db.refresh(caller_event)
        return None
    return session_row


async def _close_session(db: AsyncSession, session_row: CheckoutSession) -> None:
    session_row.status = "closed"
    session_row.open_slot = None
    await db.commit()


def _session_age(session_row: CheckoutSession) -> timedelta | None:
    created_at = _as_utc(session_row.created_at)
    if created_at is None:
        return None
    return datetime.now(timezone.utc) - created_at


async def _retire_stale_session(
    db: AsyncSession,
    *,
    session_row: CheckoutSession,
    user: User,
    flow: str,
    settings: Any,
) -> CheckoutLink | None:
    """Stop handing out a day-old unpaid link without leaving it payable.

    Returns None once the old checkout is closed and a new link may be made,
    or the old link when Square kept it and it is still safe to hand back.
    Raises ``CheckoutAlreadyPaid`` when the old link turns out to be paid and
    ``CheckoutUnavailable`` when neither a new link nor the old one is safe.
    """
    # Read now: recording a payment below may roll back and expire the rows.
    user_id, session_id = user.id, session_row.id
    link_id = session_row.square_payment_link_id
    order_id = session_row.square_order_id
    if not session_row.checkout_url and not link_id:
        # Square never gave this checkout a link, so nothing can be paid on it.
        await _close_session(db, session_row)
        return None

    if link_id:
        deletion = await delete_square_payment_link(link_id, settings=settings)
        deleted, reason = deletion.deleted, deletion.error
    else:
        deleted, reason = False, "no link id stored"

    # A payment can land on the old link up to the moment Square deletes it.
    payment, order, settled = await _payment_on_order(
        order_id,
        settings=settings,
        expected_cents=FLOW_AMOUNT_CENTS[flow],
    )
    if payment is not None:
        await _record_square_payment(
            db, user=user, payment=payment, order=order, settings=settings
        )
        if not await _paid_in_records(db, user, flow):
            logger.error(
                "Paid day-old checkout not in records after recording: "
                "user=%s flow=%s session=%s payment_id=%s",
                user_id,
                flow,
                session_id,
                payment.get("id"),
            )
        raise CheckoutAlreadyPaid(flow)

    if deleted:
        if settled or not order_id:
            await _close_session(db, session_row)
            return None
        # The link is gone, but Square has not shown whether its order was
        # paid. Hand out nothing until it does; the next request asks again.
        session_row.checkout_url = None
        await db.commit()
        logger.warning(
            "Deleted day-old checkout link; its order could not be read yet: "
            "user=%s flow=%s session=%s",
            user_id,
            flow,
            session_id,
        )
        raise CheckoutUnavailable("transient")

    age = _session_age(session_row)
    if session_row.checkout_url and age is not None and age < HAND_BACK_MAX_AGE:
        logger.warning(
            "Square kept a day-old checkout link; handing it back: "
            "user=%s flow=%s session=%s reason=%s",
            user_id,
            flow,
            session_id,
            reason,
        )
        return CheckoutLink(
            checkout_url=session_row.checkout_url,
            session_id=session_id,
            reused=True,
        )
    logger.error(
        "Square kept a checkout link too old to hand back; no new link made: "
        "user=%s flow=%s session=%s reason=%s",
        user_id,
        flow,
        session_id,
        reason,
    )
    raise CheckoutUnavailable("transient")


async def _request_link(
    db: AsyncSession,
    *,
    session_row: CheckoutSession,
    settings: Any,
    reused: bool,
) -> CheckoutLink:
    result = await create_square_payment_link_details(
        request_body=dict(session_row.request_body or {}),
        settings=settings,
    )
    event = await _bound_event(db, session_row)
    tracks_payment = event is not None and event.challenge_type == "payment"
    if result.url:
        session_row.checkout_url = result.url
        session_row.square_payment_link_id = result.payment_link_id
        session_row.square_order_id = result.order_id
        if tracks_payment and event.status == "failed":
            event.status = "pending"
            event.completed_at = None
        await db.commit()
        return CheckoutLink(
            checkout_url=result.url, session_id=session_row.id, reused=reused
        )

    if tracks_payment:
        event.status = "failed"
        event.completed_at = datetime.now(timezone.utc)
    if result.error != "transient":
        # Square refused the request outright; the next attempt starts fresh.
        session_row.status = "closed"
        session_row.open_slot = None
    await db.commit()
    logger.error(
        "Square checkout link unavailable: user=%s flow=%s session=%s reason=%s",
        session_row.user_id,
        session_row.flow,
        session_row.id,
        result.error,
    )
    raise CheckoutUnavailable(result.error or "transient")


async def get_or_create_checkout_link(
    db: AsyncSession,
    *,
    user: User,
    flow: str,
    client_key: str | None,
    settings: Any,
    bound_event: VerificationEvent | None = None,
) -> CheckoutLink:
    """Return the member's one open Square link for ``flow``, making it once.

    A link older than ``OPEN_SESSION_MAX_AGE`` is deleted at Square before a
    new one is made, so the member never holds two payable links for a flow.

    Raises ``CheckoutAlreadyPaid`` when the member already paid and
    ``CheckoutUnavailable`` when Square cannot give a link right now.
    ``bound_event`` is the passed liveness event for the $1 Bot-Shield; founder
    plans get a pending payment event made with the session.
    """
    if flow not in FLOW_AMOUNT_CENTS:
        raise ValueError(f"Unsupported checkout flow: {flow}")
    if (
        flow != BOT_SHIELD_FLOW
        and user.subscription_tier == "royalty"
        and user_has_active_subscription(user)
    ):
        raise CheckoutAlreadyPaid("royalty")
    client_key = _clean_client_key(client_key)
    async with _flow_lock(user.id, flow):
        paid = await find_paid_checkout(db, user=user, flow=flow, settings=settings)
        if paid.paid:
            raise CheckoutAlreadyPaid(flow)

        access_token = str(getattr(settings, "square_access_token", "") or "").strip()
        location_id = str(getattr(settings, "square_location_id", "") or "").strip()
        if not access_token or not location_id:
            raise CheckoutUnavailable("unconfigured")

        for _attempt in range(3):
            session_row = await _open_session(db, user.id, flow)
            if session_row is not None:
                age = _session_age(session_row)
                if age is not None and age > OPEN_SESSION_MAX_AGE:
                    old_link = await _retire_stale_session(
                        db,
                        session_row=session_row,
                        user=user,
                        flow=flow,
                        settings=settings,
                    )
                    if old_link is not None:
                        return old_link
                    continue
                if session_row.checkout_url:
                    return CheckoutLink(
                        checkout_url=session_row.checkout_url,
                        session_id=session_row.id,
                        reused=True,
                    )
                return await _request_link(
                    db, session_row=session_row, settings=settings, reused=True
                )
            session_row = await _create_session(
                db,
                user=user,
                flow=flow,
                client_key=client_key,
                settings=settings,
                bound_event=bound_event,
            )
            if session_row is not None:
                return await _request_link(
                    db, session_row=session_row, settings=settings, reused=False
                )
        raise CheckoutUnavailable("transient")
