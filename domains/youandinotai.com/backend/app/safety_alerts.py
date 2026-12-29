"""Tell the owner about safety cases on Telegram, and keep trying until it lands.

A case counts as told only when Telegram accepts the message. If that has not
happened within an hour, one email goes out as a backup and Telegram is still
tried. Alerts carry the case number, the kind and the deadline. What was reported and
who reported it stay in the app.
"""

import asyncio
import logging
import time
from datetime import datetime, timedelta, timezone

from sqlalchemy import and_, or_, select

from app.booking_mail import MAX_PER_PASS, OWNER_INBOX, RETRY_SECONDS
from app.config import get_settings
from app.database import SessionLocal
from app.email_service import (
    _build_email_message,
    _deliver_email,
    _smtp_is_configured,
    _waitlist_operator_recipients,
)
from app.models import SafetyCase
from app.safety_cases import CHILD_SAFETY_FIRST
from app.telegram import NOT_SET_UP, send_telegram, telegram_is_configured

logger = logging.getLogger(__name__)

CASES_URL = "https://youandinotai.com/app/admin/safety"
REMIND_BEFORE = timedelta(hours=24)
BACKUP_EMAIL_AFTER = timedelta(hours=1)
KINDS = {
    "removal_request": "Picture removal request",
    "user_report": "Member report",
    "post_report": "Post report",
}

# Result of the last pass, shown on /health as safetyAlerts. Never case content.
last_result = "not run yet"
_next_try = 0.0


def alert_lines(case: SafetyCase, *, reminder: bool) -> tuple[str, list[str]]:
    kind = KINDS.get(case.kind, "Safety report")
    lines = [f"Case {case.number}"]
    if case.category == "minor_safety":
        kind = f"CHILD SAFETY: {kind}"
        lines.append("The report says someone under 18 may be involved.")
    if case.due_at:
        lines.append(f"Finish by {case.due_at:%A %B %d, %H:%M} UTC (48 hours).")
    lines.append(f"Open it: {CASES_URL}")
    return (f"REMINDER: {kind}" if reminder else kind), lines


def _backup_email(subject: str, lines: list[str], settings):
    recipients = _waitlist_operator_recipients(settings)
    if OWNER_INBOX not in recipients:
        recipients.append(OWNER_INBOX)
    return _build_email_message(
        recipients=recipients,
        subject=subject,
        text_body="\n".join(lines),
        html_body=(
            "<div style='font:22px/1.5 Arial,sans-serif;color:#000;background:#fff'>"
            f"<h1 style='font-size:30px'>{subject}</h1>"
            + "".join(f"<p>{line}</p>" for line in lines)
            + "</div>"
        ),
        settings=settings,
    )


async def _email_waiting_cases(db, cases, settings) -> str:
    """One backup email per case and one per reminder. Returns a note for /health."""
    emailed = 0
    now = datetime.now(timezone.utc)
    for case in cases:
        opened, due = _utc(case.created_at), _utc(case.due_at)
        if now - opened < BACKUP_EMAIL_AFTER:
            continue
        last_day = due is not None and due < now + REMIND_BEFORE
        name = "backup_reminder_email" if last_day else "backup_email"
        if not any(done.get("action") == name for done in case.actions):
            subject, lines = alert_lines(case, reminder=last_day)
            if not _smtp_is_configured(settings):
                return ", email is not set up"
            try:
                await asyncio.to_thread(
                    _deliver_email, _backup_email(subject, lines, settings), settings
                )
            except Exception as exc:  # retried on a later pass
                step = f" at {exc.mail_step}" if hasattr(exc, "mail_step") else ""
                return f", email failed: {type(exc).__name__}{step}"
            # The owner may have acted on the case while the email was going out.
            await db.refresh(case)
            case.actions = [*case.actions, {"action": name, "at": now.isoformat()}]
            await db.commit()
        emailed += 1
    return f", {emailed} emailed instead" if emailed else ""


def _utc(moment: datetime | None) -> datetime | None:
    if moment is not None and moment.tzinfo is None:
        return moment.replace(tzinfo=timezone.utc)
    return moment


async def send_safety_alerts() -> int:
    """One alert per new case, and one more a day before a deadline."""
    global last_result, _next_try
    if time.monotonic() < _next_try:
        return 0
    settings = get_settings()
    now = datetime.now(timezone.utc)
    sent = 0
    async with SessionLocal() as db:
        cases = (
            await db.scalars(
                select(SafetyCase)
                .where(
                    SafetyCase.status == "open",
                    or_(
                        SafetyCase.alerted_at.is_(None),
                        and_(
                            SafetyCase.reminded_at.is_(None),
                            SafetyCase.due_at < now + REMIND_BEFORE,
                        ),
                    ),
                )
                .order_by(CHILD_SAFETY_FIRST, SafetyCase.created_at)
            )
        ).all()
        failure = ""
        for case in cases[:MAX_PER_PASS]:
            subject, lines = alert_lines(case, reminder=bool(case.alerted_at))
            failure = await send_telegram("\n".join([subject, *lines]), settings)
            if failure:
                _next_try = time.monotonic() + RETRY_SECONDS
                failure += await _email_waiting_cases(
                    db, cases[sent : sent + MAX_PER_PASS], settings
                )
                logger.error("Safety alert not sent: %s", failure)
                break
            if case.alerted_at:
                case.reminded_at = now
            case.alerted_at = now
            await db.commit()
            sent += 1
    if failure:
        last_result = f"{len(cases) - sent} waiting, {failure}"
    elif telegram_is_configured(settings):
        last_result = "ok"
    else:
        last_result = f"nothing waiting, {NOT_SET_UP}"
    return sent
