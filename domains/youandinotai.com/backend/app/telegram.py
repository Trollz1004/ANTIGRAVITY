"""Send the owner a Telegram message, and say why when it did not arrive."""

import httpx

NOT_SET_UP = "Telegram is not set up"
# Telegram refuses more than 4,096 characters and counts an emoji as two.
MAX_LENGTH = 2000


def _credentials(settings) -> tuple[str, str]:
    return (
        str(settings.telegram_bot_token or "").strip(),
        str(settings.telegram_chat_id or "").strip(),
    )


def telegram_is_configured(settings) -> bool:
    return all(_credentials(settings))


async def send_telegram(text: str, settings) -> str:
    """Returns "" once Telegram accepts the message, or why it did not.

    The reason is shown on /health, so it never holds the token or the text.
    """
    token, chat_id = _credentials(settings)
    if not (token and chat_id):
        return NOT_SET_UP
    # Half an emoji can't be sent, and one bad message would hold up the rest.
    text = text[:MAX_LENGTH].encode("utf-8", "replace").decode("utf-8")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={"chat_id": chat_id, "text": text},
            )
    except Exception as exc:  # type only: the address holds the token
        return f"Telegram failed: {type(exc).__name__}"
    if response.is_error:
        return f"Telegram answered {response.status_code}"
    try:
        accepted = response.json()["ok"] is True
    except (ValueError, KeyError, TypeError):
        accepted = False
    return "" if accepted else "Telegram did not accept it"
