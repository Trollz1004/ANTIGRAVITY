"""Email the owner about onlinerecycle.net bookings that nobody was told about.

The domains server and this API run on the same PC from the same checkout. The
domains server saves every booking to data/ewaste-intake/bookings.jsonl, but it
has no mail login. This API does, so it reads that file and sends the notice.
Booking IDs that were emailed go in emailed.json beside it. The domains server
reads that file, so /health stops counting them as unnotified.
"""

import asyncio
import html
import json
import logging
import os
import time
from pathlib import Path

from app.config import get_settings
from app.email_service import (
    _build_email_message,
    _deliver_email,
    _smtp_is_configured,
    _waitlist_operator_recipients,
)

logger = logging.getLogger(__name__)

OWNER_INBOX = "contact@youandinotai.com"
MAX_PER_PASS = 10
# Wait after a failure, so a wrong login is not repeated every minute.
RETRY_SECONDS = 15 * 60

# Result of the last pass, shown on /health as bookingMail. Never customer data.
last_result = "not run yet"
_next_try = 0.0

FIELDS = (
    ("Name", "fullName"),
    ("Phone", "phone"),
    ("Email", "email"),
    ("Business", "organization"),
    ("Address", "address"),
    ("City", "city"),
    ("ZIP", "zip"),
    ("Date", "date"),
    ("Time", "slotLabel"),
    ("How many", "deviceCount"),
    ("Items", "deviceList"),
    ("Notes", "notes"),
    ("Booking ID", "bookingId"),
    ("Booked at (UTC)", "createdAt"),
)


def bookings_dir() -> Path:
    override = os.environ.get("ORC_BOOKINGS_DIR", "").strip()
    if override:
        return Path(override)
    parents = Path(__file__).resolve().parents
    root = parents[4] if len(parents) > 4 else parents[-1]
    return root / "data" / "ewaste-intake"


def read_emailed(folder: Path) -> list[str]:
    path = folder / "emailed.json"
    if not path.is_file():
        return []
    return [str(item) for item in json.loads(path.read_text(encoding="utf-8"))]


def write_emailed(folder: Path, ids: list[str]) -> None:
    temp = folder / "emailed.json.tmp"
    temp.write_text(json.dumps(ids), encoding="utf-8")
    temp.replace(folder / "emailed.json")


def read_unsent(folder: Path, emailed: list[str]) -> list[dict]:
    path = folder / "bookings.jsonl"
    if not path.is_file():
        return []
    unsent = []
    for line in path.read_text(encoding="utf-8").splitlines():
        try:
            booking = json.loads(line)
        except ValueError:
            continue
        if not isinstance(booking, dict) or not booking.get("bookingId"):
            continue
        if booking.get("status") == "CANCELLED" or booking.get("notified") is True:
            continue
        if booking["bookingId"] not in emailed:
            unsent.append(booking)
    return unsent


def build_notice(booking: dict, settings):
    kind = {"pickup": "Pickup", "mailin": "Mail-in"}.get(
        str(booking.get("serviceType")), "Drop-off"
    )
    # One line only: a line break in a subject is refused by the mail library.
    when = " ".join(
        f"{booking.get('date') or ''} {booking.get('slotLabel') or ''}".split()
    )
    rows = [
        (label, str(booking.get(key) or "").strip())
        for label, key in FIELDS
        if str(booking.get(key) or "").strip()
    ]
    body = "".join(
        f"<p style='margin:0 0 12px'><b>{html.escape(label)}</b><br>{html.escape(value)}</p>"
        for label, value in rows
    )
    recipients = _waitlist_operator_recipients(settings)
    if OWNER_INBOX not in recipients:
        recipients.append(OWNER_INBOX)
    return _build_email_message(
        recipients=recipients,
        subject=f"NEW {kind.upper()} BOOKING {when}".strip(),
        text_body="\n".join(f"{label}: {value}" for label, value in rows),
        html_body=(
            "<div style='font:20px/1.4 Arial,sans-serif;color:#000;background:#fff'>"
            f"<h1 style='font-size:28px'>{kind} booking, onlinerecycle.net</h1>{body}</div>"
        ),
        settings=settings,
    )


async def email_new_bookings() -> int:
    """Send one email per booking nobody was told about. Returns how many went."""
    global last_result, _next_try
    if time.monotonic() < _next_try:
        return 0
    settings = get_settings()
    if not _smtp_is_configured(settings):
        last_result = "mail is not set up"
        return 0
    folder = bookings_dir()
    if not (folder / "bookings.jsonl").is_file():
        last_result = "no bookings file"
        return 0
    sent = 0
    failure = ""
    try:
        emailed = read_emailed(folder)
        for booking in read_unsent(folder, emailed)[:MAX_PER_PASS]:
            await asyncio.to_thread(
                _deliver_email, build_notice(booking, settings), settings
            )
            emailed.append(booking["bookingId"])
            write_emailed(folder, emailed)
            sent += 1
    except Exception as exc:  # retried on the next pass
        # Type only: the message can hold customer details.
        failure = type(exc).__name__
        if hasattr(exc, "mail_step"):
            failure += f" at {exc.mail_step}"
        _next_try = time.monotonic() + RETRY_SECONDS
        logger.error("Booking email failed: %s", failure)
    last_result = f"failed: {failure}" if failure else "ok"
    if sent:
        logger.info("Booking emails sent: %d", sent)
    return sent
