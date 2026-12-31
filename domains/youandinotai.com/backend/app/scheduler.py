"""Background task scheduler for account purging and data export."""

import glob
import json
import logging
import os
from datetime import datetime, timedelta, timezone

import aiofiles
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy import and_, delete, or_, select

from app import booking_mail, safety_alerts, webhook_retry
from app.auth import is_founder_or_admin
from app.config import get_settings
from app.database import SessionLocal
from app.logging_config import resolve_log_file
from app.models import (
    Comment,
    DataPrivacyLog,
    DoubleDateAcceptance,
    DoubleDateSession,
    Event,
    EventRSVP,
    Match,
    Message,
    Post,
    Profile,
    Swipe,
    User,
    VerificationEvent,
    VideoCall,
    VolunteerSignup,
)
from app.safety_cases import must_keep_account

logger = logging.getLogger(__name__)

EXPORT_DAYS = 7  # how long a finished export can be downloaded
EXPORTS_DIR = "exports"
os.makedirs(EXPORTS_DIR, exist_ok=True)


async def _delete_account(db, log: DataPrivacyLog) -> None:
    """Delete one member. The request row goes with the member's row."""
    user_id = log.user_id
    log.status = "completed"
    await db.flush()

    # Clear direct dependencies first
    await db.execute(delete(Message).where(Message.sender_id == user_id))
    await db.execute(delete(VideoCall).where(VideoCall.initiator_id == user_id))
    await db.execute(delete(VolunteerSignup).where(VolunteerSignup.user_id == user_id))
    await db.execute(delete(EventRSVP).where(EventRSVP.user_id == user_id))
    await db.execute(delete(Swipe).where(Swipe.user_id == user_id))
    await db.execute(delete(Post).where(Post.author_id == user_id))
    await db.execute(delete(Comment).where(Comment.author_id == user_id))
    await db.execute(
        delete(VerificationEvent).where(VerificationEvent.user_id == user_id)
    )

    # Double date cascade
    match_ids_query = select(Match.id).where(
        (Match.user_a == user_id) | (Match.user_b == user_id)
    )
    match_ids = (await db.scalars(match_ids_query)).all()

    if match_ids:
        await db.execute(
            delete(DoubleDateAcceptance).where(
                DoubleDateAcceptance.match_id.in_(match_ids)
            )
        )
        await db.execute(
            delete(DoubleDateSession).where(
                (DoubleDateSession.match_a_id.in_(match_ids))
                | (DoubleDateSession.match_b_id.in_(match_ids))
            )
        )
        await db.execute(delete(Match).where(Match.id.in_(match_ids)))

    await db.execute(delete(Event).where(Event.organizer_id == user_id))
    await db.execute(delete(Profile).where(Profile.user_id == user_id))
    await db.execute(delete(User).where(User.id == user_id))


def _record_removal(request_id, asked_at: datetime | None) -> None:
    """Keep proof that a request was carried out, with nothing about the person."""
    record = {
        "request": str(request_id),
        "asked_on": asked_at.date().isoformat() if asked_at else None,
        "removed_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
    logger.info("Account removal done: request %s", request_id)
    log_file = resolve_log_file()
    if log_file:
        path = os.path.join(os.path.dirname(log_file), "account-removals.jsonl")
        with open(path, "a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")


def _remove_exports(user_id) -> None:
    for path in glob.glob(os.path.join(EXPORTS_DIR, f"export_{user_id}_*.json")):
        os.remove(path)


def export_path(user_id, request_id) -> str:
    return os.path.join(EXPORTS_DIR, f"export_{user_id}_{request_id}.json")


async def _update_old_exports(db) -> None:
    """Offer the copies made before downloads existed; end those past their day."""
    now = datetime.now(timezone.utc)
    logs = (
        await db.scalars(
            select(DataPrivacyLog).where(
                DataPrivacyLog.action == "export_requested",
                or_(
                    DataPrivacyLog.status == "completed",
                    and_(
                        DataPrivacyLog.status.in_(("ready", "fetched")),
                        DataPrivacyLog.scheduled_for <= now,
                    ),
                ),
            )
        )
    ).all()
    for log in logs:
        path = export_path(log.user_id, log.id)
        if log.status == "completed" and os.path.exists(path):
            log.status = "ready"
            log.scheduled_for = now + timedelta(days=EXPORT_DAYS)
            continue
        try:
            if os.path.exists(path):
                os.remove(path)
        except OSError as exc:
            # Tried again next hour.
            logger.error("Old export not removed: %s", type(exc).__name__)
            continue
        log.status = "expired"
    await db.commit()


async def purge_deleted_accounts():
    """Permanent deletion of accounts marked for deletion > 30 days ago.

    Each account is its own transaction, so one that fails stays pending for
    the next night and does not hold back the others. Nothing is removed until
    ACCOUNT_REMOVAL_ENABLED is on; until then the log only says how many are due.
    """
    now = datetime.now(timezone.utc)

    async with SessionLocal() as db:
        log_ids = (
            await db.scalars(
                select(DataPrivacyLog.id).where(
                    DataPrivacyLog.action == "delete_requested",
                    DataPrivacyLog.status == "pending",
                    DataPrivacyLog.scheduled_for.is_not(None),
                    DataPrivacyLog.scheduled_for <= now,
                )
            )
        ).all()

    if not log_ids:
        return

    if not get_settings().account_removal_enabled:
        async with SessionLocal() as db:
            due = 0
            for log_id in log_ids:
                log = await db.get(DataPrivacyLog, log_id)
                member = await db.get(User, log.user_id) if log else None
                if log is None or (member and is_founder_or_admin(member)):
                    continue
                if not await must_keep_account(db, log.user_id):
                    due += 1
        logger.warning(
            "Account removal is off: %d account(s) would be removed tonight.", due
        )
        return

    logger.info(f"Purging {len(log_ids)} accounts scheduled for deletion.")

    for log_id in log_ids:
        async with SessionLocal() as db:
            try:
                # Held until the end, so the member can't take it back halfway.
                log = await db.get(DataPrivacyLog, log_id, with_for_update=True)
                if log is None or log.status != "pending":
                    continue
                member = await db.get(User, log.user_id)
                if member and is_founder_or_admin(member):
                    logger.warning("An operator account is never removed.")
                    continue
                if await must_keep_account(db, log.user_id):
                    # Stays pending, so the deletion runs once the hold ends.
                    logger.info("Account deletion waits for a safety record hold.")
                    continue
                user_id, asked_at = log.user_id, log.created_at
                await _delete_account(db, log)
                # Before the commit: a file that stays keeps the request waiting.
                _remove_exports(user_id)
                await db.commit()
            except Exception as exc:
                await db.rollback()
                logger.error(
                    "Account deletion failed; it is tried again tomorrow: %s",
                    type(exc).__name__,
                )
                continue
        try:
            _record_removal(log_id, asked_at)
        except OSError as exc:
            logger.error("Removal record not written: %s", type(exc).__name__)


async def process_data_exports():
    """Generate JSON data exports for users who requested them.

    A finished export is "ready", with its last day in scheduled_for.
    """
    async with SessionLocal() as db:
        await _update_old_exports(db)

        query = select(DataPrivacyLog).where(
            DataPrivacyLog.action == "export_requested",
            DataPrivacyLog.status == "pending",
        )
        logs = (await db.scalars(query)).all()

        for log in logs:
            user_id = log.user_id
            logger.info(f"Generating data export for user {user_id}")

            user = await db.get(User, user_id)
            if not user:
                log.status = "failed"
                continue

            profile = await db.scalar(select(Profile).where(Profile.user_id == user_id))
            messages = (
                await db.scalars(select(Message).where(Message.sender_id == user_id))
            ).all()
            matches = (
                await db.scalars(
                    select(Match).where(
                        (Match.user_a == user_id) | (Match.user_b == user_id)
                    )
                )
            ).all()

            export_data = {
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "display_name": user.display_name,
                    "created_at": (
                        user.created_at.isoformat() if user.created_at else None
                    ),
                },
                "profile": (
                    {
                        "bio": profile.bio if profile else None,
                        "interests": profile.interests if profile else [],
                        "location": profile.location if profile else None,
                    }
                    if profile
                    else None
                ),
                "messages_sent": [
                    {
                        "id": str(m.id),
                        "match_id": str(m.match_id),
                        "content": m.content,
                        "created_at": m.created_at.isoformat(),
                    }
                    for m in messages
                ],
                "matches": [
                    {
                        "id": str(m.id),
                        "user_a": str(m.user_a),
                        "user_b": str(m.user_b),
                        "matched_at": m.matched_at.isoformat(),
                    }
                    for m in matches
                ],
                "exported_at": datetime.now(timezone.utc).isoformat(),
            }

            filepath = export_path(user_id, log.id)

            try:
                async with aiofiles.open(filepath, mode="w") as f:
                    await f.write(json.dumps(export_data, indent=2))
                log.status = "ready"
                log.scheduled_for = datetime.now(timezone.utc) + timedelta(
                    days=EXPORT_DAYS
                )
                logger.info("A data copy is ready.")
            except Exception as e:
                logger.error(f"Failed to write export file: {e}")
                log.status = "failed"

        await db.commit()


def setup_scheduler():
    """Initialize and start the background scheduler."""
    scheduler = AsyncIOScheduler()
    scheduler.add_job(purge_deleted_accounts, "cron", hour=3)
    scheduler.add_job(process_data_exports, "interval", hours=1)
    scheduler.add_job(webhook_retry.scheduled_retry_task, "interval", minutes=1)
    scheduler.add_job(booking_mail.email_new_bookings, "interval", minutes=1)
    scheduler.add_job(booking_mail.telegram_new_bookings, "interval", minutes=1)
    scheduler.add_job(safety_alerts.send_safety_alerts, "interval", minutes=1)
    scheduler.start()
    logger.info("Background scheduler started.")
    return scheduler
