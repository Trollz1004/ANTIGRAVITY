"""Swipe and discovery router."""

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_verified_profile
from app.database import get_db
from app.models import Match, Profile, Swipe, User
from app.moderation import (
    blocked_by_user_subquery,
    blocked_user_subquery,
    has_block_relationship,
)
from app.schemas import (
    DiscoverProfileResponse,
    MatchResponse,
    SwipeRequest,
    SwipeResponse,
)
from app.subscriptions import user_has_active_subscription

router = APIRouter()


async def one_at_a_time(db: AsyncSession, a: uuid.UUID, b: uuid.UUID) -> None:
    """Hold other swipes between these two people until this one is saved."""
    if db.get_bind().dialect.name != "postgresql":
        return
    pair = ":".join(sorted((str(a), str(b))))
    await db.execute(select(func.pg_advisory_xact_lock(func.hashtextextended(pair, 0))))


@router.post("/swipe", response_model=SwipeResponse)
async def swipe(
    payload: SwipeRequest,
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
) -> SwipeResponse:
    if payload.target_id == user.id:
        raise HTTPException(status_code=400, detail="Cannot swipe yourself")
    if await has_block_relationship(db, user_a=user.id, user_b=payload.target_id):
        raise HTTPException(
            status_code=403, detail="That profile is unavailable due to safety settings"
        )

    # Reject an unverified (or nonexistent) target before ever storing the
    # swipe. A target obtained from a surface that doesn't filter on
    # verification (e.g. the intentionally open event/volunteering listings)
    # must not get a Swipe row: once stored, a duplicate-swipe 409 would
    # permanently block the caller from swiping again even after the target
    # verifies, and swiped_subq would permanently hide them from discovery.
    target_user = await db.get(User, payload.target_id)
    if not target_user or not target_user.bot_shield_verified:
        raise HTTPException(status_code=404, detail="Profile not found")

    await one_at_a_time(db, user.id, payload.target_id)

    # Check for duplicate swipe
    existing = await db.scalar(
        select(Swipe).where(
            Swipe.user_id == user.id,
            Swipe.target_id == payload.target_id,
        )
    )
    if existing:
        raise HTTPException(status_code=409, detail="Already swiped on this user")

    swipe = Swipe(
        id=uuid.uuid4(),
        user_id=user.id,
        target_id=payload.target_id,
        direction=payload.direction,
    )
    db.add(swipe)

    matched = False
    match_id = None

    # Check for mutual like
    if payload.direction == "like":
        mutual = await db.scalar(
            select(Swipe).where(
                Swipe.user_id == payload.target_id,
                Swipe.target_id == user.id,
                Swipe.direction == "like",
            )
        )
        # target_user.bot_shield_verified was already confirmed True above
        # (the swipe is rejected before it's ever stored if the target isn't
        # currently verified), so no separate re-check is needed here.
        if mutual:
            match = Match(
                id=uuid.uuid4(),
                user_a=user.id,
                user_b=payload.target_id,
                status="active",
            )
            db.add(match)
            matched = True
            match_id = match.id

    await db.commit()
    return SwipeResponse(matched=matched, match_id=match_id)


@router.get("/matches", response_model=list[MatchResponse])
async def get_matches(
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
) -> list[MatchResponse]:
    matches = (
        await db.scalars(
            select(Match)
            .where(
                or_(Match.user_a == user.id, Match.user_b == user.id),
                Match.status == "active",
            )
            .order_by(Match.matched_at.desc())
        )
    ).all()

    results = []
    for match in matches:
        other_id = match.user_b if match.user_a == user.id else match.user_a
        if await has_block_relationship(db, user_a=user.id, user_b=other_id):
            continue
        other_user = await db.get(User, other_id)
        # Legacy matches (formed before this gate, or where the other side
        # lost verified status) must not surface an unverified member's
        # name/photos/metadata to a verified caller -- discover and new
        # matches already exclude unverified members entirely; the match
        # list should too, same as send_message closing the conversation.
        if not other_user or not other_user.bot_shield_verified:
            continue
        other_profile = await db.scalar(
            select(Profile).where(Profile.user_id == other_id)
        )

        results.append(
            MatchResponse(
                match_id=match.id,
                user_id=other_id,
                display_name=other_user.display_name if other_user else "Unknown",
                photos=(other_profile.photos or []) if other_profile else [],
                matched_at=match.matched_at,
                last_message_at=match.last_message_at,
                # Profile.verified is only a best-effort mirror of the
                # canonical User.bot_shield_verified flag (see
                # require_verified_profile) -- serialize the canonical one so
                # a verified beta-access/pre-profile user doesn't show as
                # unverified in the UI.
                verified=(other_user.bot_shield_verified if other_user else False),
                subscription_active=(
                    user_has_active_subscription(other_user) if other_user else False
                ),
                breeze_bypass_enabled=match.breeze_bypass_enabled,
            )
        )
    return results


@router.get("/matches/{match_id}", response_model=MatchResponse)
async def get_match(
    match_id: uuid.UUID,
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
) -> MatchResponse:
    match = await db.get(Match, match_id)
    if (
        not match
        or user.id not in (match.user_a, match.user_b)
        or match.status != "active"
    ):
        raise HTTPException(status_code=404, detail="Match not found")

    other_id = match.user_b if match.user_a == user.id else match.user_a
    if await has_block_relationship(db, user_a=user.id, user_b=other_id):
        raise HTTPException(status_code=404, detail="Match not found")

    other_user = await db.get(User, other_id)
    # Same as get_matches above: don't surface a legacy match whose other
    # participant is unverified.
    if not other_user or not other_user.bot_shield_verified:
        raise HTTPException(status_code=404, detail="Match not found")
    other_profile = await db.scalar(select(Profile).where(Profile.user_id == other_id))

    return MatchResponse(
        match_id=match.id,
        user_id=other_id,
        display_name=other_user.display_name,
        photos=(other_profile.photos or []) if other_profile else [],
        matched_at=match.matched_at,
        last_message_at=match.last_message_at,
        # Canonical flag, not the Profile.verified mirror -- see get_matches above.
        verified=other_user.bot_shield_verified,
        subscription_active=user_has_active_subscription(other_user),
        breeze_bypass_enabled=match.breeze_bypass_enabled,
    )


@router.get("/discover", response_model=list[DiscoverProfileResponse])
async def discover(
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
    limit: int = 20,
) -> list[DiscoverProfileResponse]:
    # Get IDs already swiped on
    swiped_subq = select(Swipe.target_id).where(Swipe.user_id == user.id)
    blocked_by_me = blocked_by_user_subquery(user.id)
    blocked_me = blocked_user_subquery(user.id)

    # Get verified profiles excluding self and already-swiped. Filters on
    # User.bot_shield_verified (the canonical verification flag every
    # verification path sets), not Profile.verified, which is only a
    # best-effort mirror and can be stale or never-set for legitimately
    # verified users (see require_verified_profile).
    profiles = (
        await db.scalars(
            select(Profile)
            .join(User, User.id == Profile.user_id)
            .where(
                Profile.user_id != user.id,
                Profile.user_id.notin_(swiped_subq),
                Profile.user_id.notin_(blocked_by_me),
                Profile.user_id.notin_(blocked_me),
                User.bot_shield_verified.is_(True),
            )
            .order_by(func.random())
            .limit(limit)
        )
    ).all()

    results = []
    for profile in profiles:
        profile_user = await db.get(User, profile.user_id)
        if not profile_user:
            continue
        results.append(
            DiscoverProfileResponse(
                user_id=profile.user_id,
                display_name=profile_user.display_name,
                bio=profile.bio,
                age=profile.age,
                photos=profile.photos or [],
                interests=profile.interests or [],
                location=profile.shared_location,
                # Canonical flag, not the Profile.verified mirror -- see get_matches above.
                verified=profile_user.bot_shield_verified,
                subscription_active=user_has_active_subscription(profile_user),
                engagement_score=profile_user.engagement_score,
                member_badge=profile_user.member_badge,
            )
        )
    return results


@router.patch("/matches/{match_id}/breeze-bypass")
async def toggle_breeze_bypass(
    match_id: uuid.UUID,
    enabled: bool,
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
):
    """Breeze Bypass: Toggle zero-chat handshake mode for a specific match."""
    match = await db.get(Match, match_id)
    if not match or user.id not in (match.user_a, match.user_b):
        raise HTTPException(status_code=404, detail="Match not found")

    match.breeze_bypass_enabled = enabled
    await db.commit()
    return {"match_id": match_id, "breeze_bypass_enabled": enabled}
