"""Subscription term helpers and runtime truth."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.models import User

PREPAID_SUBSCRIPTION_DURATIONS = {
    "3_month": timedelta(days=90),
    "12_month": timedelta(days=365),
}


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def normalize_datetime(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if not isinstance(value, datetime):
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def build_subscription_expiry(
    tier: str | None,
    *,
    activated_at: datetime | None = None,
) -> datetime | None:
    duration = PREPAID_SUBSCRIPTION_DURATIONS.get(str(tier or "").strip())
    if duration is None:
        return None
    start = normalize_datetime(activated_at) or utc_now()
    return start + duration


def apply_plan(user: User, tier: str, *, activated_at: datetime) -> None:
    """Give the member a plan they paid for.

    A Royalty Card stays when a smaller plan is paid later. Prepaid time is
    added to the prepaid time that is left, under the longer plan's name. Any
    other plan is replaced by the new one.
    """
    current = (
        str(user.subscription_tier or "").strip()
        if user_has_active_subscription(user, now=activated_at)
        else ""
    )
    if current == "royalty":
        return
    start = activated_at
    if tier in PREPAID_SUBSCRIPTION_DURATIONS and current in (
        PREPAID_SUBSCRIPTION_DURATIONS
    ):
        start = normalize_datetime(user.subscription_expires_at) or activated_at
        user.subscription_tier = max(
            current, tier, key=PREPAID_SUBSCRIPTION_DURATIONS.__getitem__
        )
    else:
        user.subscription_tier = tier
    user.subscription_active = True
    user.subscription_expires_at = build_subscription_expiry(tier, activated_at=start)


def user_has_active_subscription(
    user: User,
    *,
    now: datetime | None = None,
) -> bool:
    if not user.subscription_active:
        return False

    tier = str(user.subscription_tier or "").strip()
    if tier not in PREPAID_SUBSCRIPTION_DURATIONS:
        return True

    expires_at = normalize_datetime(user.subscription_expires_at)
    if expires_at is None:
        return False

    current_time = normalize_datetime(now) or utc_now()
    return expires_at > current_time


def sync_subscription_state(
    user: User,
    *,
    now: datetime | None = None,
) -> bool:
    active = user_has_active_subscription(user, now=now)
    if user.subscription_active != active:
        user.subscription_active = active
    return active
