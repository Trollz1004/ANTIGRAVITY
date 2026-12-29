"""Tests for app/booking_mail.py: owner emails for onlinerecycle.net bookings."""

import asyncio
import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from app import booking_mail

SETTINGS = SimpleNamespace(
    smtp_host="smtp.example.com",
    smtp_username="",
    smtp_password="",
    email_from_address="from@example.com",
    email_from_name="Test",
    email_reply_to="",
    support_operator_email_list=[],
)


@pytest.fixture
def folder(tmp_path, monkeypatch):
    monkeypatch.setenv("ORC_BOOKINGS_DIR", str(tmp_path))
    monkeypatch.setattr(booking_mail, "get_settings", lambda: SETTINGS)
    monkeypatch.setattr(booking_mail, "_next_try", 0.0)
    monkeypatch.setattr(booking_mail, "_next_telegram_try", 0.0)
    return tmp_path


def save(folder, *bookings):
    lines = [b if isinstance(b, str) else json.dumps(b) for b in bookings]
    (folder / "bookings.jsonl").write_text("\n".join(lines), encoding="utf-8")


def booking(booking_id, **extra):
    return {
        "bookingId": booking_id,
        "serviceType": "pickup",
        "fullName": "Pat <b>",
        "phone": "3525550100",
        "date": "2026-12-28",
        "slotLabel": "10:00 AM\r\nBcc: x@example.com",
        "status": "SCHEDULED",
        "notified": False,
        **extra,
    }


def test_sends_each_untold_booking_once(folder, monkeypatch):
    sent = []
    monkeypatch.setattr(booking_mail, "_deliver_email", lambda m, _s: sent.append(m))
    save(
        folder,
        booking("A"),
        "not json",
        booking("B", notified=True),
        booking("C", status="CANCELLED"),
    )
    assert asyncio.run(booking_mail.email_new_bookings()) == 1
    assert asyncio.run(booking_mail.email_new_bookings()) == 0
    assert len(sent) == 1
    assert "\n" not in sent[0]["Subject"]
    assert sent[0]["Bcc"] is None
    assert booking_mail.OWNER_INBOX in sent[0]["To"]
    assert "3525550100" in sent[0].get_body(("plain",)).get_content()
    assert "Pat &lt;b&gt;" in sent[0].get_body(("html",)).get_content()
    assert json.loads((folder / "emailed.json").read_text()) == ["A"]


def test_failed_send_is_tried_again(folder, monkeypatch):
    def fail(message, settings):
        raise OSError("no")

    save(folder, booking("A"))
    monkeypatch.setattr(booking_mail, "_deliver_email", fail)
    assert asyncio.run(booking_mail.email_new_bookings()) == 0
    assert booking_mail.last_result == "failed: OSError"
    monkeypatch.setattr(booking_mail, "_deliver_email", lambda *_: None)
    # Not straight away: a failure waits before the next try.
    assert asyncio.run(booking_mail.email_new_bookings()) == 0
    monkeypatch.setattr(booking_mail, "_next_try", 0.0)
    assert asyncio.run(booking_mail.email_new_bookings()) == 1
    assert booking_mail.last_result == "ok"


def test_no_bookings_file_is_quiet(folder):
    assert asyncio.run(booking_mail.email_new_bookings()) == 0
    assert booking_mail.last_result == "no bookings file"


def test_default_folder_is_the_repo_data_folder(monkeypatch):
    monkeypatch.delenv("ORC_BOOKINGS_DIR", raising=False)
    folder = booking_mail.bookings_dir()
    assert folder.parts[-2:] == ("data", "ewaste-intake")
    assert (folder.parent.parent / "ops" / "domains-server").is_dir()


def made(hours_ago):
    return (datetime.now(timezone.utc) - timedelta(hours=hours_ago)).isoformat()


@pytest.fixture
def phone(monkeypatch):
    sent = []

    async def send(text, _settings):
        sent.append(text)
        return ""

    monkeypatch.setattr(booking_mail, "send_telegram", send)
    return sent


def test_first_message_says_alerts_are_on_and_is_never_repeated(
    folder, phone, monkeypatch
):
    asyncio.run(booking_mail.telegram_new_bookings())
    asyncio.run(booking_mail.telegram_new_bookings())
    assert phone == [booking_mail.ALERTS_ON]
    monkeypatch.setenv("ORC_BOOKINGS_DIR", str(folder / "missing"))
    asyncio.run(booking_mail.telegram_new_bookings())
    assert len(phone) == 1


def test_new_booking_goes_to_telegram_once_and_email_still_goes(
    folder, phone, monkeypatch
):
    asyncio.run(booking_mail.telegram_new_bookings())
    phone.clear()
    mails = []
    monkeypatch.setattr(booking_mail, "_deliver_email", lambda m, _s: mails.append(m))
    save(
        folder,
        booking("OLD", createdAt=made(24 * 13)),
        booking("NO-DATE"),
        booking("A", createdAt=made(1)),
        booking("B", createdAt=made(1), notified=True),
        booking("C", createdAt=made(1), status="CANCELLED"),
    )
    assert asyncio.run(booking_mail.telegram_new_bookings()) == 1
    assert asyncio.run(booking_mail.telegram_new_bookings()) == 0
    assert len(phone) == 1
    assert phone[0].startswith("NEW PICKUP BOOKING 2026-12-28 10:00 AM")
    assert "3525550100" in phone[0]
    assert booking_mail.last_telegram_result == "ok"
    assert asyncio.run(booking_mail.email_new_bookings()) == 3
    assert len(mails) == 3


def test_refused_booking_telegram_is_tried_again(folder, monkeypatch):
    booking_mail.write_emailed(folder, ["alerts-on"], booking_mail.TELEGRAM_LIST)
    answers = ["Telegram answered 500", ""]

    async def send(_text, _settings):
        return answers.pop(0)

    monkeypatch.setattr(booking_mail, "send_telegram", send)
    save(folder, booking("A", createdAt=made(1)))
    assert asyncio.run(booking_mail.telegram_new_bookings()) == 0
    assert booking_mail.last_telegram_result == "Telegram answered 500"
    assert asyncio.run(booking_mail.telegram_new_bookings()) == 0
    assert len(answers) == 1  # waited
    monkeypatch.setattr(booking_mail, "_next_telegram_try", 0.0)
    assert asyncio.run(booking_mail.telegram_new_bookings()) == 1
