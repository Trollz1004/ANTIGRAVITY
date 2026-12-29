"""Transactional email helpers for the YouAndINotAI backend."""

from __future__ import annotations

import asyncio
import html
import logging
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path

from app.config import Settings

logger = logging.getLogger(__name__)


def _mail_key_file() -> Path | None:
    """The mail key the owner saved with ops/t5500/turn-on-mail.cmd, if there is one.

    It lives outside the repo and is looked up on every send, so saving a new key
    needs no restart. With no file, the SMTP settings are used.
    """
    override = os.environ.get("MAIL_KEY_FILE", "").strip()
    shared = os.environ.get("PROGRAMDATA", "").strip()
    if override:
        path = Path(override)
    elif shared:
        path = Path(shared) / "Antigravity" / "secrets" / "resend-mail-key.txt"
    else:
        return None
    return path if path.is_file() else None


def _smtp_is_configured(settings: Settings) -> bool:
    if _mail_key_file():
        return True

    has_host = bool(str(getattr(settings, "smtp_host", "") or "").strip())
    has_from = bool(str(getattr(settings, "email_from_address", "") or "").strip())
    has_user = bool(str(getattr(settings, "smtp_username", "") or "").strip())
    has_password = bool(str(getattr(settings, "smtp_password", "") or "").strip())

    if not has_host or not has_from:
        return False

    if has_user != has_password:
        logger.warning(
            "SMTP credentials are incomplete; skipping welcome email delivery."
        )
        return False

    return True


def _build_founder_badge_subject() -> str:
    return "Founder Badge unlocked"


def _build_email_message(
    *,
    recipients: list[str],
    subject: str,
    text_body: str,
    html_body: str,
    settings: Settings,
) -> EmailMessage:
    message = EmailMessage()
    message["To"] = ", ".join(recipients)
    message["From"] = f"{settings.email_from_name} <{settings.email_from_address}>"
    if settings.email_reply_to:
        message["Reply-To"] = settings.email_reply_to
    message["Subject"] = subject
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")
    return message


def _build_founder_badge_text(
    *,
    display_name: str | None,
    app_url: str,
) -> str:
    name = (display_name or "there").strip() or "there"
    return (
        f"Hi {name},\n\n"
        "Your Founder Badge is live.\n\n"
        "Your $1 Bot-Shield payment is complete, and your verified-human status is active.\n\n"
        "What this unlocks:\n"
        "- Founder Badge on your account\n"
        "- Verified-human access for protected platform features\n"
        "- Early standing as the platform moves toward launch\n\n"
        "Platform note:\n"
        "- Your payment is for platform access and verification\n"
        "- Any later mission support follows the founder's current operating policy\n\n"
        f"Open the platform: {app_url}\n\n"
        "Josh Coleman\n"
        "Founder, YouAndINotAI\n"
    )


def _build_founder_badge_html(
    *,
    display_name: str | None,
    app_url: str,
) -> str:
    name = html.escape((display_name or "there").strip() or "there")
    safe_url = html.escape(app_url, quote=True)
    return f"""
<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#1f2937;line-height:1.6;">
  <div style="background:#111827;padding:28px 24px;text-align:center;border-radius:16px 16px 0 0;">
    <div style="color:#f9fafb;font-size:28px;font-weight:700;">YouAndINotAI</div>
    <div style="color:#f472b6;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">
      Founder Badge unlocked
    </div>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px;padding:28px 24px;background:#ffffff;">
    <p style="margin:0 0 16px;">Hi {name},</p>
    <p style="margin:0 0 16px;">
      Your <strong>Founder Badge</strong> is live. Your $1 Bot-Shield payment is complete,
      and your verified-human status is active.
    </p>
    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:16px 18px;margin:20px 0;">
      <div style="font-weight:700;margin-bottom:8px;">What this unlocks</div>
      <ul style="margin:0;padding-left:18px;">
        <li>Founder Badge on your account</li>
        <li>Verified-human access for protected platform features</li>
        <li>Early standing as the platform moves toward launch</li>
      </ul>
    </div>
    <div style="background:#fff1f2;border:1px solid #fbcfe8;border-radius:12px;padding:16px 18px;margin:20px 0;">
      <div style="font-weight:700;margin-bottom:8px;">Platform note</div>
      <div>Your payment is for platform access and verification.</div>
      <div>Any later mission support follows the founder's current operating policy.</div>
    </div>
    <p style="margin:20px 0;">
      <a href="{safe_url}" style="display:inline-block;background:#ec4899;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:700;">
        Open YouAndINotAI
      </a>
    </p>
    <p style="margin:24px 0 0;">
      Josh Coleman<br>
      Founder, YouAndINotAI
    </p>
  </div>
</div>
""".strip()


def _build_waitlist_confirmation_subject() -> str:
    return "You’re on the YouAndINotAI waitlist"


def _build_waitlist_confirmation_text(
    *,
    recipient_email: str,
    app_url: str,
) -> str:
    return (
        "You’re on the YouAndINotAI waitlist.\n\n"
        "This is a confirmation for your launch-update signup.\n"
        "No charge was made and no account was created from this form.\n\n"
        f"We’ll send future updates to: {recipient_email}\n"
        f"Site: {app_url}\n\n"
        "If you did not request this, you can ignore this email.\n\n"
        "Josh Coleman\n"
        "Founder, YouAndINotAI\n"
    )


def _build_waitlist_confirmation_html(
    *,
    recipient_email: str,
    app_url: str,
) -> str:
    safe_email = html.escape(recipient_email)
    safe_url = html.escape(app_url, quote=True)
    return f"""
<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#1f2937;line-height:1.6;">
  <div style="background:#111827;padding:28px 24px;text-align:center;border-radius:16px 16px 0 0;">
    <div style="color:#f9fafb;font-size:28px;font-weight:700;">YouAndINotAI</div>
    <div style="color:#f472b6;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">
      Waitlist confirmation
    </div>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px;padding:28px 24px;background:#ffffff;">
    <p style="margin:0 0 16px;">You’re on the YouAndINotAI waitlist.</p>
    <p style="margin:0 0 16px;">
      This confirmation is for your launch-update signup only. No charge was made and no account was created from this form.
    </p>
    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:16px 18px;margin:20px 0;">
      <div style="font-weight:700;margin-bottom:8px;">Signup address</div>
      <div>{safe_email}</div>
    </div>
    <p style="margin:20px 0;">
      <a href="{safe_url}" style="display:inline-block;background:#ec4899;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:700;">
        Visit YouAndINotAI
      </a>
    </p>
    <p style="margin:0;">If you did not request this, you can ignore this email.</p>
    <p style="margin:24px 0 0;">
      Josh Coleman<br>
      Founder, YouAndINotAI
    </p>
  </div>
</div>
""".strip()


def _waitlist_operator_recipients(settings: Settings) -> list[str]:
    recipients: list[str] = []
    for candidate in [
        *settings.support_operator_email_list,
        str(settings.email_reply_to or "").strip().lower(),
        str(settings.email_from_address or "").strip().lower(),
    ]:
        normalized = candidate.strip().lower()
        if normalized and normalized not in recipients:
            recipients.append(normalized)
    return recipients


def _build_waitlist_notification_subject() -> str:
    return "New YouAndINotAI waitlist signup"


def _build_waitlist_notification_text(
    *,
    recipient_email: str,
    app_url: str,
) -> str:
    return (
        "A new YouAndINotAI waitlist signup was received.\n\n"
        f"Email: {recipient_email}\n"
        f"Site: {app_url}\n"
    )


def _build_waitlist_notification_html(
    *,
    recipient_email: str,
    app_url: str,
) -> str:
    safe_email = html.escape(recipient_email)
    safe_url = html.escape(app_url, quote=True)
    return f"""
<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#1f2937;line-height:1.6;">
  <div style="background:#111827;padding:24px;color:#f9fafb;font-size:24px;font-weight:700;">
    New YouAndINotAI waitlist signup
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;background:#ffffff;">
    <p style="margin:0 0 12px;"><strong>Email:</strong> {safe_email}</p>
    <p style="margin:0;"><strong>Site:</strong> <a href="{safe_url}">{safe_url}</a></p>
  </div>
</div>
""".strip()


def _deliver_email(message: EmailMessage, settings: Settings) -> None:
    host, port = settings.smtp_host, int(settings.smtp_port)
    username, password = settings.smtp_username, settings.smtp_password
    step = "key"
    sent = False
    try:
        key_file = _mail_key_file()
        # utf-8-sig: Windows tools may put a byte order mark at the start.
        key = key_file.read_text(encoding="utf-8-sig").strip() if key_file else ""
        if key:
            host, port, username, password = "smtp.resend.com", 465, "resend", key
            # Resend only sends from the domain that was verified there.
            if not settings.email_from_address.lower().endswith("@youandinotai.com"):
                message.replace_header(
                    "From", f"{settings.email_from_name} <noreply@youandinotai.com>"
                )
        # Port 465 speaks TLS from the first byte. A plain hello there gets hung up on.
        use_ssl = port == 465 or (settings.smtp_use_ssl and not key)
        connect = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
        step = "connect"
        with connect(host, port, timeout=30) as server:
            if not use_ssl:
                server.ehlo()
                if settings.smtp_use_starttls:
                    step = "starttls"
                    server.starttls()
                    server.ehlo()
            if username and password:
                step = "login"
                server.login(username, password)
            step = "send"
            server.send_message(message)
            sent = True
    except Exception as exc:
        if sent:  # the server took the mail; a bad goodbye must not send it twice
            logger.warning("Mail sent, but closing failed: %s", type(exc).__name__)
            return
        exc.mail_step = step  # which step failed, shown on /health
        raise


async def send_welcome_email(
    *,
    recipient_email: str,
    display_name: str | None,
    settings: Settings,
) -> bool:
    """Deliver the Founder Badge welcome email when SMTP is configured."""
    if not _smtp_is_configured(settings):
        logger.info(
            "Skipping Founder Badge welcome email; SMTP is not configured for recipient=%s",
            recipient_email,
        )
        return False

    app_url = (
        str(settings.app_url or "https://youandinotai.com").strip()
        or "https://youandinotai.com"
    )
    text_body = _build_founder_badge_text(
        display_name=display_name,
        app_url=app_url,
    )
    html_body = _build_founder_badge_html(
        display_name=display_name,
        app_url=app_url,
    )
    message = _build_email_message(
        recipients=[recipient_email],
        subject=_build_founder_badge_subject(),
        text_body=text_body,
        html_body=html_body,
        settings=settings,
    )

    await asyncio.to_thread(_deliver_email, message, settings)
    logger.info("Founder Badge welcome email sent to %s", recipient_email)
    return True


async def send_waitlist_confirmation(
    *,
    recipient_email: str,
    settings: Settings,
) -> bool:
    if not _smtp_is_configured(settings):
        logger.info(
            "Skipping waitlist confirmation email; SMTP is not configured for recipient=%s",
            recipient_email,
        )
        return False

    app_url = (
        str(settings.app_url or "https://youandinotai.com").strip()
        or "https://youandinotai.com"
    )
    message = _build_email_message(
        recipients=[recipient_email],
        subject=_build_waitlist_confirmation_subject(),
        text_body=_build_waitlist_confirmation_text(
            recipient_email=recipient_email,
            app_url=app_url,
        ),
        html_body=_build_waitlist_confirmation_html(
            recipient_email=recipient_email,
            app_url=app_url,
        ),
        settings=settings,
    )
    await asyncio.to_thread(_deliver_email, message, settings)
    logger.info("Waitlist confirmation email sent to %s", recipient_email)
    return True


async def send_waitlist_operator_notice(
    *,
    recipient_email: str,
    settings: Settings,
) -> bool:
    if not _smtp_is_configured(settings):
        return False

    recipients = _waitlist_operator_recipients(settings)
    if not recipients:
        logger.info(
            "Skipping waitlist operator notice; no operator recipients configured for %s",
            recipient_email,
        )
        return False

    app_url = (
        str(settings.app_url or "https://youandinotai.com").strip()
        or "https://youandinotai.com"
    )
    message = _build_email_message(
        recipients=recipients,
        subject=_build_waitlist_notification_subject(),
        text_body=_build_waitlist_notification_text(
            recipient_email=recipient_email,
            app_url=app_url,
        ),
        html_body=_build_waitlist_notification_html(
            recipient_email=recipient_email,
            app_url=app_url,
        ),
        settings=settings,
    )
    await asyncio.to_thread(_deliver_email, message, settings)
    logger.info("Waitlist operator notice sent for %s", recipient_email)
    return True


def _build_password_reset_subject() -> str:
    return "Reset your YouAndINotAI password"


def _build_password_reset_text(
    *,
    display_name: str | None,
    reset_url: str,
    expires_minutes: int,
) -> str:
    name = (display_name or "there").strip() or "there"
    return (
        f"Hi {name},\n\n"
        "We received a request to reset your YouAndINotAI password.\n\n"
        f"Use this single-use link to set a new password (valid for {expires_minutes} minutes):\n"
        f"{reset_url}\n\n"
        "If you did not request a password reset, you can ignore this email and your password will stay the same.\n\n"
        "Josh Coleman\n"
        "Founder, YouAndINotAI\n"
    )


def _build_password_reset_html(
    *,
    display_name: str | None,
    reset_url: str,
    expires_minutes: int,
) -> str:
    name = html.escape((display_name or "there").strip() or "there")
    safe_url = html.escape(reset_url, quote=True)
    return f"""
<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#1f2937;line-height:1.6;">
  <div style="background:#111827;padding:28px 24px;text-align:center;border-radius:16px 16px 0 0;">
    <div style="color:#f9fafb;font-size:28px;font-weight:700;">YouAndINotAI</div>
    <div style="color:#ffd21e;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">
      Password reset
    </div>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px;padding:28px 24px;background:#ffffff;">
    <p style="margin:0 0 16px;">Hi {name},</p>
    <p style="margin:0 0 16px;">
      We received a request to reset your YouAndINotAI password. This single-use link expires in {expires_minutes} minutes.
    </p>
    <p style="margin:20px 0;">
      <a href="{safe_url}" style="display:inline-block;background:#111827;color:#ffd21e;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;">
        Reset Password
      </a>
    </p>
    <p style="margin:0 0 16px;word-break:break-all;font-size:13px;color:#4b5563;">
      {safe_url}
    </p>
    <p style="margin:0;">
      If you did not request a password reset, you can ignore this email and your password will stay the same.
    </p>
    <p style="margin:24px 0 0;">
      Josh Coleman<br>
      Founder, YouAndINotAI
    </p>
  </div>
</div>
""".strip()


async def send_password_reset_email(
    *,
    recipient_email: str,
    display_name: str | None,
    reset_url: str,
    expires_minutes: int,
    settings: Settings,
) -> bool:
    """Deliver a single-use password reset link when SMTP is configured."""
    if not _smtp_is_configured(settings):
        logger.warning("Skipping password reset email; SMTP mail is not configured.")
        return False

    message = _build_email_message(
        recipients=[recipient_email],
        subject=_build_password_reset_subject(),
        text_body=_build_password_reset_text(
            display_name=display_name,
            reset_url=reset_url,
            expires_minutes=expires_minutes,
        ),
        html_body=_build_password_reset_html(
            display_name=display_name,
            reset_url=reset_url,
            expires_minutes=expires_minutes,
        ),
        settings=settings,
    )
    await asyncio.to_thread(_deliver_email, message, settings)
    logger.info("Password reset email sent")
    return True


sendWelcomeEmail = send_welcome_email
