"""Data privacy router for self-service data access requests."""

import uuid
from datetime import datetime, timedelta, timezone

import aiofiles
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user, is_founder_or_admin
from app.database import get_db
from app.models import DataPrivacyLog, Match, Message, Profile, User
from app.scheduler import export_path
from app.schemas import (
    PrivacyActionResponse,
    PrivacyMyDataResponse,
    PrivacyProfileSummary,
    PrivacyRequestResponse,
)

router = APIRouter(prefix="/privacy")

# Waiting to be carried out, or an export that is ready to download.
OPEN_STATUSES = ("pending", "ready")


async def _get_existing_open_request(
    db: AsyncSession,
    user_id: uuid.UUID,
    action: str,
) -> DataPrivacyLog | None:
    return await db.scalar(
        select(DataPrivacyLog)
        .where(
            DataPrivacyLog.user_id == user_id,
            DataPrivacyLog.action == action,
            DataPrivacyLog.status.in_(OPEN_STATUSES),
        )
        .order_by(DataPrivacyLog.created_at.desc())
    )


def _action_response(log: DataPrivacyLog) -> PrivacyActionResponse:
    return PrivacyActionResponse(
        status=log.status,
        action=log.action,
        request_id=log.id,
        scheduled_for=log.scheduled_for,
    )


async def _record_action(
    db: AsyncSession,
    user_id: uuid.UUID,
    action: str,
    status: str,
    scheduled_for: datetime | None = None,
) -> DataPrivacyLog:
    log = DataPrivacyLog(
        id=uuid.uuid4(),
        user_id=user_id,
        action=action,
        status=status,
        scheduled_for=scheduled_for,
        created_at=datetime.now(timezone.utc),
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log


@router.get("/my-data", response_model=PrivacyMyDataResponse)
async def get_my_data(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyMyDataResponse:
    profile = await db.scalar(select(Profile).where(Profile.user_id == user.id))

    match_ids_stmt = select(Match.id).where(
        or_(Match.user_a == user.id, Match.user_b == user.id)
    )

    message_count = (
        await db.scalar(
            select(func.count(Message.id)).where(Message.match_id.in_(match_ids_stmt))
        )
    ) or 0
    match_count = (
        await db.scalar(
            select(func.count(Match.id)).where(
                or_(Match.user_a == user.id, Match.user_b == user.id)
            )
        )
    ) or 0

    pending_logs = (
        await db.scalars(
            select(DataPrivacyLog)
            .where(
                DataPrivacyLog.user_id == user.id,
                DataPrivacyLog.status.in_(OPEN_STATUSES),
            )
            .order_by(DataPrivacyLog.created_at.desc())
        )
    ).all()
    last_export = await db.scalar(
        select(DataPrivacyLog)
        .where(
            DataPrivacyLog.user_id == user.id,
            DataPrivacyLog.action == "export_requested",
        )
        .order_by(DataPrivacyLog.created_at.desc())
        .limit(1)
    )

    profile_summary = None
    photos_count = 0
    if profile:
        photos_count = len(profile.photos or [])
        profile_summary = PrivacyProfileSummary(
            bio=profile.bio,
            age=profile.age,
            gender=profile.gender,
            looking_for=profile.looking_for,
            location=profile.location,
            interests=list(profile.interests or []),
            verified=user.bot_shield_verified,
            location_enabled=profile.location_enabled,
        )

    return PrivacyMyDataResponse(
        user_id=user.id,
        email=user.email,
        display_name=user.display_name,
        created_at=user.created_at,
        profile=profile_summary,
        message_count=message_count,
        match_count=match_count,
        photos_count=photos_count,
        pending_requests=[
            PrivacyRequestResponse.model_validate(log) for log in pending_logs
        ],
        last_export=(
            PrivacyRequestResponse.model_validate(last_export) if last_export else None
        ),
    )


@router.post("/export", response_model=PrivacyActionResponse, status_code=202)
async def request_data_export(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyActionResponse:
    existing = await _get_existing_open_request(db, user.id, "export_requested")
    if existing:
        return _action_response(existing)

    log = await _record_action(db, user.id, "export_requested", "pending")
    return _action_response(log)


@router.get("/export/{request_id}")
async def download_data_export(
    request_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Send the member their own finished export."""
    # "fetched" still works while the file is there, so a dropped download can
    # be tried again.
    log = await db.scalar(
        select(DataPrivacyLog).where(
            DataPrivacyLog.id == request_id,
            DataPrivacyLog.user_id == user.id,
            DataPrivacyLog.action == "export_requested",
            DataPrivacyLog.status.in_(("ready", "fetched")),
        )
    )
    if not log:
        raise HTTPException(status_code=404, detail="Export not found")

    try:
        async with aiofiles.open(export_path(user.id, log.id), mode="rb") as f:
            content = await f.read()
    except FileNotFoundError:
        # Close the request, so the member can ask for a new copy.
        log.status = "expired"
        await db.commit()
        raise HTTPException(status_code=404, detail="Export not found") from None

    log.status = "fetched"
    await db.commit()
    return Response(
        content=content,
        media_type="application/json",
        headers={
            "Cache-Control": "private, no-store",
            "Content-Disposition": 'attachment; filename="youandinotai-export.json"',
        },
    )


@router.post("/delete", response_model=PrivacyActionResponse, status_code=202)
async def request_account_deletion(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyActionResponse:
    if is_founder_or_admin(user):
        raise HTTPException(status_code=400, detail="An operator account stays")
    existing = await _get_existing_open_request(db, user.id, "delete_requested")
    if existing:
        return _action_response(existing)

    log = await _record_action(
        db,
        user.id,
        "delete_requested",
        "pending",
        scheduled_for=datetime.now(timezone.utc) + timedelta(days=30),
    )
    return _action_response(log)


@router.post("/delete/cancel", response_model=PrivacyActionResponse)
async def cancel_account_deletion(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyActionResponse:
    logs = (
        await db.scalars(
            select(DataPrivacyLog)
            .where(
                DataPrivacyLog.user_id == user.id,
                DataPrivacyLog.action == "delete_requested",
                DataPrivacyLog.status == "pending",
            )
            .with_for_update()
        )
    ).all()
    if not logs:
        raise HTTPException(status_code=404, detail="No deletion is waiting")
    for log in logs:
        log.status = "cancelled"
    await db.commit()
    return _action_response(logs[0])


@router.post("/location/disable", response_model=PrivacyActionResponse)
async def disable_location_tracking(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyActionResponse:
    profile = await db.scalar(select(Profile).where(Profile.user_id == user.id))
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    profile.location_enabled = False
    log = await _record_action(db, user.id, "location_disabled", "completed")
    return _action_response(log)
