"""V8 Bot-Shield liveness detection and verification flow.

Iron Wall migration: legacy checkout removed. Square is the sole payment processor.

Flow:
1. POST /verify/challenge — generates a liveness challenge (math + timing)
2. POST /verify/submit — validates the challenge response, calculates trust score
3. GET /verify/status — returns current verification status + trust score
4. POST /verify/confirm — requires BOTH passed liveness AND the $1 payment

Only the $1 Bot-Shield payment counts toward the badge; a founder plan payment
does not replace it (``app.verification_service.bot_shield_payment_clause``).
A payment counts once the Square webhook recorded it, or once the API asked
Square and Square confirmed it (``app.checkout_sessions``). Every pass of the
timed question reuses the member's one open Square link, so a second click or
a reload never makes a second payment link.

Trust Score (0-100):
- Email verified: 20 pts (auto — they registered with email)
- Liveness challenge passed: 40 pts
- Account age: up to 20 pts (1 pt per day, max 20)
- Activity score: up to 20 pts (matches/messages/posts)
"""

import hashlib
import logging
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.checkout_sessions import (
    BOT_SHIELD_FLOW,
    CheckoutAlreadyPaid,
    CheckoutUnavailable,
    ReturnHints,
    confirm_paid_checkout,
    get_or_create_checkout_link,
)
from app.config import get_settings
from app.database import get_db
from app.email_service import send_welcome_email
from app.models import Match, Message, Post, User, VerificationEvent
from app.payment_truth import (
    BOT_SHIELD_CENTS,
    email_supported_for_square_checkout,
)
from app.rate_limit_redis import enforce_route_rate_limit
from app.revenue_allocation import mark_revenue_allocation_refunded
from app.square_checkout import refund_square_payment
from app.subscriptions import normalize_datetime, user_has_active_subscription
from app.verification_service import (
    has_completed_payment,
    has_passed_liveness,
    has_started_verification,
    lock_user_for_verification,
    promote_user_verification_if_ready,
    revoke_user_verification_for_refund,
)

router = APIRouter(prefix="/verify")
logger = logging.getLogger(__name__)

# Challenge config
CHALLENGE_EXPIRY_SECONDS = 300  # 5 minutes
MIN_SOLVE_TIME_SECONDS = 3  # must take at least 3s (bots solve instantly)


class ChallengeResponse(BaseModel):
    challenge_id: str
    challenge_type: str
    question: str
    issued_at: str
    expires_at: str


class ChallengeSubmitRequest(BaseModel):
    challenge_id: str
    answer: str
    # One key per browser tab, reused on every click and reload of this checkout.
    checkout_key: str | None = Field(default=None, max_length=128)


class ConfirmRequest(BaseModel):
    """Ids Square adds to the return address. The API checks them with Square."""

    order_id: str | None = Field(default=None, max_length=128)
    transaction_id: str | None = Field(default=None, max_length=128)


class ChallengeResult(BaseModel):
    passed: bool
    trust_score: float
    message: str
    checkout_url: str | None = None


class VerificationStatus(BaseModel):
    verified: bool
    trust_score: float
    tier: str  # 'unverified', 'gold', 'platinum'
    bot_shield_paid: bool
    subscription_active: bool
    checks_completed: int


class CheckoutResponse(BaseModel):
    checkout_url: str
    session_id: str


class RefundResponse(BaseModel):
    refunded: bool
    verified: bool
    amount_cents: int
    status: str
    refund_id: str | None = None
    message: str


class RefundStatusResponse(BaseModel):
    available: bool
    expires_at: str | None = None
    until: str | None = None


REFUND_WINDOW_DAYS = 3


def _generate_math_challenge() -> tuple[str, str]:
    """Generate a simple math challenge. Answer is the string of the result."""
    import random

    a = random.randint(10, 99)
    b = random.randint(1, 9)
    op = random.choice(["+", "-", "*"])
    if op == "+":
        answer = a + b
    elif op == "-":
        answer = a - b
    else:
        answer = a * b
    return f"What is {a} {op} {b}?", str(answer)


async def _has_completed_payment(db: AsyncSession, user_id) -> bool:
    """Check if a user's $1 Bot-Shield payment is on record.

    Iron Wall enforcement: No free verifications.
    Returns True only for a completed $1 Bot-Shield payment row; a founder
    plan payment does not count.
    """
    return await has_completed_payment(db, user_id)


def _hash_answer(answer: str, token: str) -> str:
    """Hash answer with token to store — we never store plaintext."""
    return hashlib.sha256(f"{answer}:{token}".encode()).hexdigest()


async def _calculate_trust_score(user: User, db: AsyncSession) -> float:
    """Calculate Trust Score (0-100) based on verification + activity."""
    score = 0.0

    # Email verified: 20 pts (they registered, so email is confirmed)
    score += 20.0

    # Liveness passed: 40 pts (withheld when verification was revoked by a refund)
    passed = (
        await db.scalar(
            select(func.count(VerificationEvent.id))
            .where(VerificationEvent.user_id == user.id)
            .where(VerificationEvent.status == "passed")
            .where(VerificationEvent.challenge_type == "liveness")
        )
        or 0
    )
    has_refund_without_active_badge = False
    if passed > 0:
        refunded_count = (
            await db.scalar(
                select(func.count(VerificationEvent.id))
                .where(VerificationEvent.user_id == user.id)
                .where(VerificationEvent.challenge_type == "payment")
                .where(VerificationEvent.status == "refunded")
            )
            or 0
        )
        if refunded_count > 0 and not await has_completed_payment(db, user.id):
            has_refund_without_active_badge = True
    if passed > 0 and not has_refund_without_active_badge:
        score += 40.0

    # Account age: up to 20 pts (1 per day, max 20)
    age_days = (
        datetime.now(timezone.utc) - user.created_at.replace(tzinfo=timezone.utc)
    ).days
    score += min(age_days, 20)

    # Activity: up to 20 pts
    matches = (
        await db.scalar(
            select(func.count(Match.id)).where(
                (Match.user_a == user.id) | (Match.user_b == user.id)
            )
        )
        or 0
    )
    messages = (
        await db.scalar(
            select(func.count(Message.id)).where(Message.sender_id == user.id)
        )
        or 0
    )
    posts = (
        await db.scalar(select(func.count(Post.id)).where(Post.author_id == user.id))
        or 0
    )
    activity = min(matches * 2 + messages * 0.5 + posts * 3, 20)
    score += activity

    return min(round(score, 1), 100.0)


@router.post("/challenge", response_model=ChallengeResponse)
async def create_challenge(
    request: Request,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ChallengeResponse:
    """Start a V8 liveness challenge. Returns a math question with a time window."""
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="verify:challenge",
        limit=settings.verify_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )

    # Check if already verified
    if user.bot_shield_verified:
        raise HTTPException(status_code=400, detail="Already verified")

    question, answer = _generate_math_challenge()
    token = secrets.token_urlsafe(32)
    answer_hash = _hash_answer(answer, token)

    now = datetime.now(timezone.utc)
    expires = now + timedelta(seconds=CHALLENGE_EXPIRY_SECONDS)

    event = VerificationEvent(
        user_id=user.id,
        challenge_type="liveness",
        challenge_token=f"{token}:{answer_hash}",
        status="pending",
        amount_cents=BOT_SHIELD_CENTS,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)

    return ChallengeResponse(
        challenge_id=str(event.id),
        challenge_type="liveness_math",
        question=question,
        issued_at=now.isoformat(),
        expires_at=expires.isoformat(),
    )


@router.post("/submit", response_model=ChallengeResult)
async def submit_challenge(
    request: Request,
    req: ChallengeSubmitRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ChallengeResult:
    """Submit the answer to a liveness challenge. Returns trust score + checkout URL on pass."""

    try:
        challenge_uuid = uuid.UUID(req.challenge_id)
    except ValueError:
        raise HTTPException(status_code=422, detail="invalid challenge_id format")

    event = await db.scalar(
        select(VerificationEvent)
        .where(VerificationEvent.id == challenge_uuid)
        .where(VerificationEvent.user_id == user.id)
        .where(VerificationEvent.status == "pending")
    )
    if not event:
        raise HTTPException(
            status_code=404, detail="Challenge not found or already completed"
        )

    # Check expiry
    elapsed = (
        datetime.now(timezone.utc) - event.created_at.replace(tzinfo=timezone.utc)
    ).total_seconds()
    if elapsed > CHALLENGE_EXPIRY_SECONDS:
        event.status = "expired"
        await db.commit()
        raise HTTPException(status_code=410, detail="Challenge expired")

    # Anti-bot: must take at least MIN_SOLVE_TIME_SECONDS
    if elapsed < MIN_SOLVE_TIME_SECONDS:
        event.status = "failed"
        event.completed_at = datetime.now(timezone.utc)
        await db.commit()
        return ChallengeResult(
            passed=False,
            trust_score=await _calculate_trust_score(user, db),
            message="Challenge completed too quickly. Please try again.",
        )

    # Verify answer
    token, stored_hash = event.challenge_token.split(":", 1)
    submitted_hash = _hash_answer(req.answer.strip(), token)

    if submitted_hash != stored_hash:
        event.status = "failed"
        event.completed_at = datetime.now(timezone.utc)
        await db.commit()
        return ChallengeResult(
            passed=False,
            trust_score=await _calculate_trust_score(user, db),
            message="Incorrect answer. You can try a new challenge.",
        )

    # Passed!
    event.status = "passed"
    event.completed_at = datetime.now(timezone.utc)
    trust = await _calculate_trust_score(user, db)
    event.trust_score = trust
    await db.commit()

    settings = get_settings()

    square_ready_email = email_supported_for_square_checkout(user.email)
    already_paid = await has_completed_payment(db, user.id)
    checkout_url = None
    if not already_paid and square_ready_email:
        try:
            checkout = await get_or_create_checkout_link(
                db,
                user=user,
                flow=BOT_SHIELD_FLOW,
                client_key=req.checkout_key,
                settings=settings,
                bound_event=event,
            )
            checkout_url = checkout.checkout_url
        except CheckoutAlreadyPaid:
            # Square confirmed a payment the webhook never delivered.
            already_paid = True
        except CheckoutUnavailable:
            checkout_url = None

    # If the user has already completed payment (e.g. payment arrived before or during liveness),
    # promote verification immediately!
    if already_paid:
        was_verified = user.bot_shield_verified
        promoted = await promote_user_verification_if_ready(db, user)
        if promoted:
            db_user = await lock_user_for_verification(db, user.id)
            if db_user is not None:
                db_user.bot_shield_verified = True
            await db.commit()
            if not was_verified:
                try:
                    await send_welcome_email(
                        recipient_email=user.email,
                        display_name=user.display_name,
                        settings=settings,
                    )
                except Exception as exc:
                    logger.error("Welcome email failed: %s", type(exc).__name__)
        return ChallengeResult(
            passed=True,
            trust_score=await _calculate_trust_score(user, db),
            message="Liveness verified! Your $1 Bot-Shield verification is complete.",
            checkout_url=None,
        )

    return ChallengeResult(
        passed=True,
        trust_score=trust,
        message=(
            "Liveness verified! Complete the $1 Bot-Shield payment to earn your badge."
            if checkout_url
            else (
                "Liveness verified. Add a real email address to unlock Square checkout."
                if not square_ready_email
                else "Liveness verified, but secure Square checkout is temporarily unavailable. Please try again shortly."
            )
        ),
        checkout_url=checkout_url,
    )


@router.get("/status", response_model=VerificationStatus)
async def verification_status(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VerificationStatus:
    """Get current verification status and trust score.

    A member who ever started the timed question but has no recorded $1 payment
    and no badge yet gets a check with Square, so a payment the webhook never
    delivered still counts. ``bot_shield_paid`` is about the $1 only: a
    founder plan payment does not make it true.
    """

    bot_shield_paid = await has_completed_payment(db, user.id)
    if (
        not bot_shield_paid
        and not user.bot_shield_verified
        and await has_started_verification(db, user.id)
    ):
        found = await confirm_paid_checkout(
            db, user=user, flow=BOT_SHIELD_FLOW, settings=get_settings()
        )
        bot_shield_paid = found.paid
    trust = await _calculate_trust_score(user, db)
    checks = (
        await db.scalar(
            select(func.count(VerificationEvent.id))
            .where(VerificationEvent.user_id == user.id)
            .where(VerificationEvent.status != "refunded")
        )
        or 0
    )

    # Tier logic
    subscription_active = user_has_active_subscription(user)
    if subscription_active and user.bot_shield_verified:
        tier = "platinum"
    elif user.bot_shield_verified:
        tier = "gold"
    else:
        tier = "unverified"

    return VerificationStatus(
        verified=user.bot_shield_verified,
        trust_score=trust,
        tier=tier,
        bot_shield_paid=bot_shield_paid,
        subscription_active=subscription_active,
        checks_completed=checks,
    )


@router.post("/confirm")
async def confirm_verification(
    request: Request,
    hints: ConfirmRequest | None = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Called after payment succeeds (webhook or client-side confirmation).

    SECURITY: This endpoint requires BOTH:
      1. A passed liveness challenge
      2. A completed $1 Bot-Shield payment (a founder plan payment does not count)

    Without both conditions met, verification is denied.
    This prevents free verification bypass (Iron Wall enforcement).

    When no payment is recorded yet, the API asks Square first: the member's
    own checkout orders, then the order or payment id the browser brought back
    from Square's redirect. A payment counts only when Square says it is
    completed for $1 and it is this member's: its signed reference names them,
    or its order is one their own $1 checkout made.

    A member who already holds the badge keeps it: the answer is verified,
    with no check and no call to Square.
    """

    if user.bot_shield_verified:
        return {
            "verified": True,
            "trust_score": await _calculate_trust_score(user, db),
            "tier": "platinum" if user_has_active_subscription(user) else "gold",
        }

    if not await has_completed_payment(db, user.id):
        await confirm_paid_checkout(
            db,
            user=user,
            flow=BOT_SHIELD_FLOW,
            settings=get_settings(),
            hints=ReturnHints(
                order_id=hints.order_id if hints else None,
                transaction_id=hints.transaction_id if hints else None,
            ),
        )

    try:
        # Re-read and lock the user row so concurrent confirm requests cannot
        # race each other into multiple promotion attempts.
        locked_user = await lock_user_for_verification(db, user.id)
        if not locked_user:
            raise HTTPException(status_code=404, detail="User not found")

        # Check 1: Must have a passed liveness event
        if not await has_passed_liveness(db, locked_user.id):
            if await has_completed_payment(db, locked_user.id):
                raise HTTPException(
                    status_code=400,
                    detail="Your $1 payment is confirmed. Answer one new timed question to activate your badge with no new charge.",
                )
            raise HTTPException(
                status_code=400,
                detail="No passed liveness challenge found. Complete the Bot-Shield challenge first.",
            )

        # Check 2: Must have a completed payment event
        if not await has_completed_payment(db, locked_user.id):
            raise HTTPException(
                status_code=402,
                detail="Payment required. Complete the $1 Bot-Shield payment before verification.",
            )

        promoted = await promote_user_verification_if_ready(db, locked_user)
        if not promoted:
            raise HTTPException(
                status_code=400,
                detail="Your $1 payment is confirmed. Answer one new timed question to activate your badge with no new charge.",
            )
        user.bot_shield_verified = True
        trust = await _calculate_trust_score(locked_user, db)
        await db.commit()
    except HTTPException:
        if db.in_transaction():
            await db.rollback()
        raise
    except Exception:
        if db.in_transaction():
            await db.rollback()
        raise

    return {
        "verified": True,
        "trust_score": trust,
        "tier": "platinum" if user_has_active_subscription(locked_user) else "gold",
    }


@router.get(
    "/refund-status",
    response_model=RefundStatusResponse,
    response_model_exclude_none=True,
)
async def refund_status(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> RefundStatusResponse:
    """Return whether the signed-in member can request a 3-day $1 Bot-Shield refund."""
    settings = get_settings()
    if not settings.bot_shield_refund_enabled:
        return RefundStatusResponse(available=False)

    prior_user_refund = await db.scalar(
        select(VerificationEvent.id)
        .where(VerificationEvent.user_id == user.id)
        .where(VerificationEvent.challenge_type == "payment")
        .where(VerificationEvent.status == "refunded")
        .limit(1)
    )
    if prior_user_refund is not None:
        return RefundStatusResponse(available=False)

    payment_event = await db.scalar(
        select(VerificationEvent)
        .where(VerificationEvent.user_id == user.id)
        .where(VerificationEvent.challenge_type == "payment")
        .where(VerificationEvent.status == "completed")
        .where(VerificationEvent.amount_cents == BOT_SHIELD_CENTS)
        .order_by(VerificationEvent.created_at.desc())
    )
    payment_id = (
        str(payment_event.square_payment_id or "").strip()
        if payment_event is not None
        else ""
    )
    if payment_event is None or not payment_id:
        return RefundStatusResponse(available=False)

    fingerprint = str(payment_event.card_fingerprint or "").strip()
    if fingerprint:
        prior_instrument_refund = await db.scalar(
            select(VerificationEvent.id)
            .where(VerificationEvent.challenge_type == "payment")
            .where(VerificationEvent.status == "refunded")
            .where(VerificationEvent.card_fingerprint == fingerprint)
            .limit(1)
        )
        if prior_instrument_refund is not None:
            return RefundStatusResponse(available=False)

    paid_at = normalize_datetime(payment_event.completed_at or payment_event.created_at)
    if paid_at is None:
        return RefundStatusResponse(available=False)

    deadline_dt = paid_at + timedelta(days=REFUND_WINDOW_DAYS)
    if datetime.now(timezone.utc) > deadline_dt:
        return RefundStatusResponse(available=False)

    deadline_iso = deadline_dt.isoformat()
    return RefundStatusResponse(
        available=True,
        expires_at=deadline_iso,
        until=deadline_iso,
    )


@router.post("/refund", response_model=RefundResponse)
async def refund_verification(
    request: Request,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> RefundResponse:
    """Issue a one-time $1 Bot-Shield refund within 3 days of payment and revoke verification."""
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="verify:refund",
        limit=settings.verify_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )
    if not settings.bot_shield_refund_enabled:
        raise HTTPException(
            status_code=404,
            detail="Not found",
        )

    try:
        locked_user = await lock_user_for_verification(db, user.id)
        if not locked_user:
            raise HTTPException(status_code=404, detail="User not found")

        prior_user_refund = await db.scalar(
            select(VerificationEvent.id)
            .where(VerificationEvent.user_id == locked_user.id)
            .where(VerificationEvent.challenge_type == "payment")
            .where(VerificationEvent.status == "refunded")
            .limit(1)
        )
        if prior_user_refund is not None:
            raise HTTPException(
                status_code=409,
                detail="A $1 Bot-Shield refund has already been processed for this account.",
            )

        payment_event = await db.scalar(
            select(VerificationEvent)
            .where(VerificationEvent.user_id == locked_user.id)
            .where(VerificationEvent.challenge_type == "payment")
            .where(VerificationEvent.status == "completed")
            .where(VerificationEvent.amount_cents == BOT_SHIELD_CENTS)
            .order_by(VerificationEvent.created_at.desc())
        )
        payment_id = (
            str(payment_event.square_payment_id or "").strip()
            if payment_event is not None
            else ""
        )
        if payment_event is None or not payment_id:
            raise HTTPException(
                status_code=404,
                detail="No refundable $1 Bot-Shield payment found.",
            )

        fingerprint = str(payment_event.card_fingerprint or "").strip()
        if fingerprint:
            prior_instrument_refund = await db.scalar(
                select(VerificationEvent.id)
                .where(VerificationEvent.challenge_type == "payment")
                .where(VerificationEvent.status == "refunded")
                .where(VerificationEvent.card_fingerprint == fingerprint)
                .limit(1)
            )
            if prior_instrument_refund is not None:
                raise HTTPException(
                    status_code=409,
                    detail="A $1 Bot-Shield refund is not available for this payment.",
                )

        paid_at = normalize_datetime(
            payment_event.completed_at or payment_event.created_at
        )
        if paid_at is None or (datetime.now(timezone.utc) - paid_at) > timedelta(
            days=REFUND_WINDOW_DAYS
        ):
            raise HTTPException(
                status_code=400,
                detail="The 3-day $1 Bot-Shield refund window has passed.",
            )

        idempotency_key = f"bot-shield-refund-{payment_id}"
        refund_result = await refund_square_payment(
            payment_id=payment_id,
            amount_cents=BOT_SHIELD_CENTS,
            idempotency_key=idempotency_key,
            settings=settings,
        )
        if not refund_result:
            logger.error(
                "Bot-Shield refund request could not be completed for user=%s payment_id=%s",
                locked_user.id,
                payment_id,
            )
            raise HTTPException(
                status_code=502,
                detail="Square refund is temporarily unavailable. Please try again shortly.",
            )

        refund_id = str(refund_result.get("id") or "").strip() or None
        refund_status = str(refund_result.get("status") or "PENDING").strip().upper()

        await revoke_user_verification_for_refund(
            db,
            payment_id,
            user=locked_user,
            payment_event=payment_event,
            square_refund_id=refund_id,
            member_asked=True,
        )
        user.bot_shield_verified = False
        await mark_revenue_allocation_refunded(
            db,
            square_payment_id=payment_id,
            square_refund_id=refund_id,
        )
        await db.commit()
    except HTTPException:
        if db.in_transaction():
            await db.rollback()
        raise
    except Exception:
        if db.in_transaction():
            await db.rollback()
        raise

    logger.info(
        "Bot-Shield refund initiated: user=%s payment_id=%s refund_id=%s status=%s",
        locked_user.id,
        payment_id,
        refund_id,
        refund_status,
    )
    return RefundResponse(
        refunded=True,
        verified=False,
        amount_cents=BOT_SHIELD_CENTS,
        status=refund_status,
        refund_id=refund_id,
        message="Your $1 refund has started. Your Verified Human badge is now off.",
    )
