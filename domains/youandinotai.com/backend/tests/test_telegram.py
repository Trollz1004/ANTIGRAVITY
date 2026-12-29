"""Tests for app/telegram.py: a message counts only when Telegram accepts it."""

import asyncio
import json
import logging
from types import SimpleNamespace

import httpx
import pytest

from app import telegram
from app.logging_config import setup_logging
from app.support_service import _support_ticket_alert_message

SETTINGS = SimpleNamespace(telegram_bot_token="123:secret", telegram_chat_id="42")
REAL_CLIENT = httpx.AsyncClient


def answer(monkeypatch, handler):
    monkeypatch.setattr(
        telegram.httpx,
        "AsyncClient",
        lambda **kwargs: REAL_CLIENT(transport=httpx.MockTransport(handler), **kwargs),
    )


def send(settings=SETTINGS):
    return asyncio.run(telegram.send_telegram("hello", settings))


def test_accepted_message(monkeypatch):
    seen = []

    def handler(request):
        seen.append(request)
        return httpx.Response(200, json={"ok": True})

    answer(monkeypatch, handler)
    assert send() == ""
    assert b"42" in seen[0].content and b"hello" in seen[0].content


@pytest.mark.parametrize(
    "response, reason",
    [
        (httpx.Response(403, json={"ok": False}), "Telegram answered 403"),
        (httpx.Response(200, json={"ok": False}), "Telegram did not accept it"),
        (httpx.Response(200, text="<html>"), "Telegram did not accept it"),
        (httpx.Response(200, json=[]), "Telegram did not accept it"),
    ],
)
def test_anything_else_is_a_failure(monkeypatch, response, reason):
    answer(monkeypatch, lambda _request: response)
    assert send() == reason


def test_no_connection_is_a_failure_without_the_token(monkeypatch):
    def handler(request):
        raise httpx.ConnectError(f"cannot reach {request.url}")

    answer(monkeypatch, handler)
    assert send() == "Telegram failed: ConnectError"


def test_malformed_token_is_a_failure_without_the_token():
    settings = SimpleNamespace(telegram_bot_token="12\n3", telegram_chat_id="42")
    assert send(settings) == "Telegram failed: InvalidURL"


@pytest.mark.parametrize("missing", ["telegram_bot_token", "telegram_chat_id"])
def test_missing_setting(missing):
    settings = SimpleNamespace(**{**vars(SETTINGS), missing: " "})
    assert send(settings) == "Telegram is not set up"


def test_the_token_never_reaches_the_log(monkeypatch, caplog):
    answer(monkeypatch, lambda _r: httpx.Response(200, json={"ok": True}))
    setup_logging()
    logging.getLogger().addHandler(caplog.handler)
    try:
        send()
    finally:
        logging.getLogger().removeHandler(caplog.handler)
    assert "secret" not in caplog.text


def test_long_or_broken_text_still_goes_through(monkeypatch):
    sent = []

    def handler(request):
        sent.append(json.loads(request.content)["text"])
        return httpx.Response(200, json={"ok": True})

    answer(monkeypatch, handler)
    assert (
        asyncio.run(telegram.send_telegram("\ud83d" + "\U0001f4e6" * 5000, SETTINGS))
        == ""
    )
    # Telegram counts an emoji as two characters and refuses more than 4,096.
    assert len(sent[0].encode("utf-16-le")) // 2 <= 4096


def test_safety_ticket_alert_leaves_out_who_and_what():
    ticket = SimpleNamespace(id="T1", category="safety", customer_message="private")
    user = SimpleNamespace(display_name="Pat", email="pat@example.com")
    text = _support_ticket_alert_message(ticket=ticket, user=user)
    assert "T1" in text
    assert "Pat" not in text and "pat@" not in text and "private" not in text
