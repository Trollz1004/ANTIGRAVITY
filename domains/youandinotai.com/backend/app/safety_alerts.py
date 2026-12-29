"""Tell the owner about safety cases, and keep trying until one alert goes out.

Alerts carry the case number, the kind and the deadline. What was reported and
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
from app.support_service import (
    _send_telegram_support_alert,
    _send_whatsapp_support_alert,
)

logger = logging.getLogger(__name__)

CASES_URL = "https://youandinotai.com/app/admin/safety"
REMIND_BEFORE = timedelta(hours=24)
KINDS = {
    "removal_request": "Picture removal request",
    "user_report": "Member report",
    "post_report": "Post report",
}

# Result of the last pass, shown on /health as safetyAlerts. Never case content.
last_result = "not run yet"
_next_try = 0.0


def alert_lines(case: SafetyCase) -> tuple[str, list[str]]:
    kind = KINDS.get(case.kind, "Safety report")
    lines = [f"Case {case.number}"]
    if case.category == "minor_safety":
        kind = f"CHILD SAFETY: {kind}"
        lines.append("The report says someone under 18 may be involved.")
    if case.due_at:
        lines.append(f"Finish by {case.due_at:%A %B %d, %H:%M} UTC (48 hours).")
    lines.append(f"Open it: {CASES_URL}")
    return (f"REMINDER: {kind}" if case.alerted_at else kind), lines


async def _send_one(case: SafetyCase, settings) -> str:
    """Try email, then the phone channels. Returns why it failed, or ""."""
    subject, lines = alert_lines(case)
    failure = "no alert channel is set up"
    if _smtp_is_configured(settings):
        recipients = _waitlist_operator_recipients(settings)
        if OWNER_INBOX not in recipients:
            recipients.append(OWNER_INBOX)
        message = _build_email_message(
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
        try:
            await asyncio.to_thread(_deliver_email, message, settings)
            return ""
        except Exception as exc:  # retried on a later pass
            failure = f"failed: {type(exc).__name__}"
            if hasattr(exc, "mail_step"):
                failure += f" at {exc.mail_step}"
    text = "\n".join([subject, *lines])
    for send in (_send_telegram_support_alert, _send_whatsapp_support_alert):
        try:
            if await send(message=text, settings=settings):
                return ""
        except Exception:
            logger.error("Safety phone alert failed")
    return failure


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
            failure = await _send_one(case, settings)
            if failure:
                _next_try = time.monotonic() + RETRY_SECONDS
                logger.error("Safety alert not sent: %s", failure)
                break
            if case.alerted_at:
                case.reminded_at = now
            case.alerted_at = now
            await db.commit()
            sent += 1
    last_result = f"{len(cases) - sent} waiting, {failure}" if failure else "ok"
    return sent
