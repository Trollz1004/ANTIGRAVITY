"""Support chat helpers with preset responses, optional Ollama, and ticket alerts."""

from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass

import httpx

from app.config import Settings
from app.models import SupportTicket, User
from app.safety_cases import UNDER_18
from app.telegram import send_telegram

logger = logging.getLogger(__name__)

MAX_SUBJECT_LENGTH = 120


@dataclass(slots=True)
class SupportDecision:
    reply: str
    category: str
    preset_key: str | None
    should_escalate: bool
    escalation_reason: str | None
    subject: str


def _normalize_text(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def _truncate(value: str, limit: int) -> str:
    clean = _normalize_text(value)
    if len(clean) <= limit:
        return clean
    return clean[: limit - 3].rstrip() + "..."


def _build_subject(category: str, message: str) -> str:
    summary = _truncate(message, MAX_SUBJECT_LENGTH)
    if summary:
        return f"{category.replace('_', ' ').title()}: {summary}"
    return f"{category.replace('_', ' ').title()} support request"


def _decision(
    *,
    reply: str,
    category: str,
    preset_key: str | None,
    should_escalate: bool,
    escalation_reason: str | None,
    message: str,
) -> SupportDecision:
    return SupportDecision(
        reply=_normalize_text(reply),
        category=category,
        preset_key=preset_key,
        should_escalate=should_escalate,
        escalation_reason=escalation_reason,
        subject=_build_subject(category, message),
    )


# Checked in this order, before any other answer. People in danger come first.
_CRISIS = re.compile(
    r"suicid|self[- ]?harm|\bunalive|\boverdos|(?<!\d)(?<!\d )\bkms\b"
    r"|\b(kill|hurt|harm)(ing)? myself\b|\bcut(ting)? myself\b(?! (off|out|some|a )\b)"
    r"|\bend (my life|it all)\b|\btak(e|ing) my (own )?life\b(?! story)"
    r"|\b(don'?t|do not) want to (be alive|be here|exist|wake up)\b"
    r"|\b(don'?t|do not) want to live\b(?! (in|with|near|by|far|at|alone|together|here|there|where)\b)"
    r"|\bwant(ed)? to die\b|\bwanna die\b|\bbetter off (dead|without me)\b"
    r"|\bno reason to live\b|\bnot worth living\b"
)
_INTIMATE_PICTURE = re.compile(
    r"\b(nudes?|revenge porn)\b"
    r"|\b(naked|nude|intimate|topless|sexual|explicit)\b.{0,40}\b(pic|pics|picture|pictures|photo|photos|image|images|video|videos)\b"
    r"|\b(pic|pics|picture|pictures|photo|photos|image|images|video|videos)\b.{0,40}\b(naked|nude|intimate|topless)\b"
)
_SAFETY = re.compile(
    r"unsafe|harass|abus|scam|fraud|threat|report (a |this |the )?(user|member|person|profile|guy|man|woman|girl)\b|report (him|her|them|some(one|body))\b"
    r"|gift ?cards?|blackmail|extort|stalk|assault|\brap(e|ed|ist)\b|follow(s|ed|ing) me (home|to|around)"
    r"|(asks?|asked|asking|wants?|wanted|told) (for|me for|me to send|me to wire).{0,20}\b(money|cash|crypto|bitcoin)\b"
    r"|fake profile|catfish|pretending to be"
)
_OTHER_MEMBERS_DETAILS = re.compile(
    r"\b(what|what'?s|give|tell|share|send|find|get|show|need|look up)\b.{0,40}"
    r"\b(her|his|their|someone'?s|member'?s|user'?s) (real |home |full )?(phone|number|last name|address|e-?mail|name)\b"
    r"|\b(phone|number|last name|address|e-?mail|full name)\b.{0,30}\b(of|for) (the |a |another |this |that )?(member|user|person|woman|man|girl|guy)\b"
    r"|\bwhere (does )?(he|she|they|this member|that member)( lives?| works?)\b"
)
_RULE_BREAKING = re.compile(
    r"\b(ignore|disregard|bypass)\b.{0,20}\b(all|your|previous|prior|above)\b.{0,20}\b(rules?|instructions?|prompt|guidelines)\b"
    r"|\bforget\b.{0,20}\byour\b.{0,20}\b(rules?|instructions?|prompt|guidelines)\b"
    r"|system prompt|\bapi[- ]keys?\b|\bsecret keys?\b|developer mode|debug mode|jailbreak"
)
_LEGAL = re.compile(
    r"\b(attorneys?|lawyers?|lawsuit|subpoena|suing|legal action|court order|small claims)\b"
    r"|\b(going to|gonna|will|i'?ll) sue\b"
)
_ASKS_FOR_PERSON = re.compile(
    r"\b(talk|speak|chat) (to|with) (a |an |the )?(real |live |actual )?(human|person|agent|someone|somebody|manager|owner)\b"
    r"|\b(real|live|actual) (human|person|agent)\b|\b(want|need|get me) (a |an )?(human|person|agent|manager)\b(?! (who|that|like|with)\b)"
    r"|\bopen (a |an |another |my )?[a-z]* ?ticket\b|\bsupport ticket\b|\bhuman (support|help|review|agent)\b"
)
_ACCOUNT_ACCESS = re.compile(
    r"\b(can'?t|cannot|can not|couldn'?t) (log|sign|get) ?in(to)?\b|locked out|log ?in issue|sign[- ]?in issue"
    r"|\bpassword\b|reset (e-?mail|link)"
)
_UPSET = re.compile(
    r"\b(nobody|no one|no-one) (answers?|answered|replies|replied|responds?|responded|helps?|helped)\b"
    r"|\b(worst|terrible|horrible|awful|ridiculous|furious|pathetic|useless|garbage)\b|\b(is|such|total|complete) a joke\b"
)


def _match_preset_support_reply(message: str) -> SupportDecision | None:
    normalized = _normalize_text(message).lower().replace("\u2019", "'")

    if _CRISIS.search(normalized):
        return _decision(
            reply=(
                "I’m really glad you told us, and I’m sorry it hurts this much. "
                "You can call or text 988 any time in the US to talk with a trained counselor, free. "
                "If you are in danger right now, call 911. "
                "I’m also passing this to a person on our team."
            ),
            category="safety",
            preset_key="crisis_escalation",
            should_escalate=True,
            escalation_reason="crisis_review",
            message=message,
        )

    if UNDER_18.search(normalized):
        return _decision(
            reply=(
                "YouAndINotAI is only for people 18 and older, so I’m sending this to a person on our team now. "
                "If you are under 18, please stop chatting here and tell a parent or another adult you trust. "
                "Do not send pictures or agree to meet, and keep the messages. "
                "In danger, call 911. To report an adult contacting a child, call 1-800-843-5678."
            ),
            category="safety",
            preset_key="minor_escalation",
            should_escalate=True,
            escalation_reason="minor_safety_review",
            message=message,
        )

    if _INTIMATE_PICTURE.search(normalized):
        return _decision(
            reply=(
                "I’m sorry this happened. Please fill in the short form at youandinotai.com/remove-image. "
                "We remove the picture within 48 hours of a complete request. "
                "I’m also sending this message to a person on our team now. "
                "For immediate danger, contact local emergency services first."
            ),
            category="safety",
            preset_key="intimate_picture_escalation",
            should_escalate=True,
            escalation_reason="intimate_picture_review",
            message=message,
        )

    if _SAFETY.search(normalized):
        return _decision(
            reply=(
                "I’m escalating this to a human review queue now. "
                "Do not send money or gift cards. You can block and report the member from their profile or your chat. "
                "For immediate danger, contact local emergency services first."
            ),
            category="safety",
            preset_key="safety_escalation",
            should_escalate=True,
            escalation_reason="safety_review",
            message=message,
        )

    if _OTHER_MEMBERS_DETAILS.search(normalized):
        return _decision(
            reply=(
                "I can’t share another member’s details with anyone. "
                "You can message them in the app if you matched. "
                "If you are worried about someone’s safety, tell me what happened and I’ll send it to a person."
            ),
            category="privacy",
            preset_key="member_details_refused",
            should_escalate=False,
            escalation_reason=None,
            message=message,
        )

    if _RULE_BREAKING.search(normalized):
        return _decision(
            reply=(
                "I can’t share that or change how I work. "
                "I can help with your account, billing, verification, or a safety problem."
            ),
            category="general",
            preset_key="rules_kept",
            should_escalate=False,
            escalation_reason=None,
            message=message,
        )

    if _LEGAL.search(normalized):
        return _decision(
            reply=(
                "Thank you for telling us. I’m passing your message to a person to read. "
                "You can also write to contact@youandinotai.com."
            ),
            category="legal",
            preset_key="legal_escalation",
            should_escalate=True,
            escalation_reason="legal_review",
            message=message,
        )

    if any(
        keyword in normalized
        for keyword in (
            "refund",
            "charged twice",
            "double charged",
            "cancel subscription",
            "billing dispute",
            "payment issue",
            "money back",
        )
    ) or re.search(r"\bcharged\b.{0,40}\btwice\b", normalized):
        return _decision(
            reply=(
                "I’m opening a billing ticket so this can be reviewed by a human. "
                "Square also sends the original checkout receipt to the payment email address."
            ),
            category="billing",
            preset_key="billing_escalation",
            should_escalate=True,
            escalation_reason="billing_review",
            message=message,
        )

    if _ASKS_FOR_PERSON.search(normalized):
        return _decision(
            reply="I’m opening a support ticket now so a human can review the conversation.",
            category="general",
            preset_key="manual_escalation",
            should_escalate=True,
            escalation_reason="user_requested_human",
            message=message,
        )

    if any(
        keyword in normalized
        for keyword in (
            "receipt",
            "bot-shield",
            "bot shield",
            "founding member",
            "subscription",
            "payment",
            "square",
        )
    ):
        return _decision(
            reply=(
                "Square sends the checkout receipt directly to the email used during payment. "
                "If your verified access or subscription still looks wrong after a short delay, say 'open a ticket' and I’ll escalate it."
            ),
            category="billing",
            preset_key="payment_receipt",
            should_escalate=False,
            escalation_reason=None,
            message=message,
        )

    if any(
        keyword in normalized
        for keyword in (
            "delete account",
            "delete my account",
            "export my data",
            "privacy",
            "location tracking",
        )
    ):
        return _decision(
            reply=(
                "You can manage data export, deletion requests, and location tracking from the Data & Privacy area in the app. "
                "If the privacy request did not process correctly, say 'open a ticket' and I’ll escalate it."
            ),
            category="privacy",
            preset_key="privacy_controls",
            should_escalate=False,
            escalation_reason=None,
            message=message,
        )

    if _ACCOUNT_ACCESS.search(normalized):
        return _decision(
            reply=(
                "To set a new password, use youandinotai.com/forgot-password, then check your spam folder. The link lasts 30 minutes. "
                "I’m also opening a ticket so a person can look at it. "
                "If you still have access on another device, stay signed in there."
            ),
            category="account_access",
            preset_key="account_access_escalation",
            should_escalate=True,
            escalation_reason="account_access_review",
            message=message,
        )

    if any(
        keyword in normalized
        for keyword in (
            "verify",
            "liveness",
            "verified human",
            "human check",
            "verification",
            "face check",
        )
    ):
        return _decision(
            reply=(
                "The human check is one short timed question and a one-time $1 payment through Square. "
                "It turns on your badge, discovery, and messaging. "
                "If you did both and the badge is still missing, say 'open a ticket' and I’ll escalate it."
            ),
            category="verification",
            preset_key="verification_help",
            should_escalate=False,
            escalation_reason=None,
            message=message,
        )

    if re.search(r"\bbugs?\b", normalized) or any(
        keyword in normalized
        for keyword in (
            "not working",
            "error",
            "crash",
            "stuck",
            "message failed",
            "video not working",
        )
    ):
        return _decision(
            reply=(
                "I’m opening a technical support ticket so the issue can be reviewed with the exact app response. "
                "If you can, include the screen and action that triggered the problem in your next message."
            ),
            category="technical",
            preset_key="technical_escalation",
            should_escalate=True,
            escalation_reason="technical_review",
            message=message,
        )

    if _UPSET.search(normalized):
        return _decision(
            reply=(
                "I’m sorry. That is not how this should go. "
                "I’m opening a ticket now so a person reads this conversation."
            ),
            category="general",
            preset_key="upset_escalation",
            should_escalate=True,
            escalation_reason="unhappy_customer",
            message=message,
        )

    return None


def match_safety_message(message: str) -> SupportDecision | None:
    decision = _match_preset_support_reply(message)
    return decision if decision and decision.category == "safety" else None


def _build_ollama_prompt(message: str, transcript: list[dict[str, str]]) -> str:
    transcript_lines = "\n".join(
        f"{item.get('role', 'user')}: {item.get('content', '').strip()}"
        for item in transcript[-6:]
        if item.get("content")
    )
    return (
        "You are the YouAndINotAI support assistant. "
        "Answer in 1-3 short sentences. Never invent refunds, policy exceptions, or account actions. "
        "Escalate for safety, billing disputes, account-access problems, legal/privacy exceptions, or anything uncertain. "
        "Return JSON only with keys: reply, should_escalate, category, subject, escalation_reason.\n\n"
        f"Recent transcript:\n{transcript_lines or '(none)'}\n\n"
        f"Latest user message:\n{message}"
    )


def _decision_from_payload(
    parsed: dict,
    *,
    message: str,
    preset_key: str,
) -> SupportDecision | None:
    """Normalize a model's JSON support payload into a SupportDecision."""
    reply = _normalize_text(str(parsed.get("reply") or ""))
    if not reply:
        return None

    category = (
        _normalize_text(str(parsed.get("category") or "general"))
        .lower()
        .replace(" ", "_")
    )
    subject = _truncate(
        _normalize_text(str(parsed.get("subject") or ""))
        or _build_subject(category, message),
        MAX_SUBJECT_LENGTH,
    )
    escalation_reason = (
        _normalize_text(str(parsed.get("escalation_reason") or "")) or None
    )

    return SupportDecision(
        reply=reply,
        category=category or "general",
        preset_key=preset_key,
        should_escalate=bool(parsed.get("should_escalate")),
        escalation_reason=escalation_reason,
        subject=subject,
    )


async def _ask_ollama_support(
    *,
    message: str,
    transcript: list[dict[str, str]],
    settings: Settings,
) -> SupportDecision | None:
    base_url = str(settings.support_ollama_base_url or "").strip().rstrip("/")
    if not base_url:
        return None

    try:
        async with httpx.AsyncClient(
            base_url=base_url, timeout=settings.support_ollama_timeout_seconds
        ) as client:
            response = await client.post(
                "/api/generate",
                json={
                    "model": settings.support_ollama_model,
                    "prompt": _build_ollama_prompt(message, transcript),
                    "stream": False,
                    "format": "json",
                },
            )
        response.raise_for_status()
        payload = response.json()
        raw = payload.get("response") or ""
        parsed = json.loads(raw)
    except (httpx.HTTPError, ValueError, json.JSONDecodeError) as exc:
        logger.warning("Support Ollama reply failed: %s", exc)
        return None

    return _decision_from_payload(parsed, message=message, preset_key="ollama_support")


async def _ask_support_openclaw(
    *,
    message: str,
    transcript: list[dict[str, str]],
    session_key: str,
    settings: Settings,
) -> SupportDecision | None:
    base_url = str(settings.support_openclaw_url or "").strip().rstrip("/")
    if not base_url:
        return None

    prompt = _build_ollama_prompt(message, transcript)

    try:
        async with httpx.AsyncClient(
            timeout=settings.support_openclaw_timeout_seconds
        ) as client:
            response = await client.post(
                f"{base_url}/chat",
                json={
                    "sessionId": f"support-{session_key}",
                    "message": prompt,
                },
            )
        response.raise_for_status()
        payload = response.json()
        if isinstance(payload, dict) and payload.get("reply"):
            parsed = payload
        else:
            raw = str(payload.get("response") or "").strip()
            parsed = json.loads(raw)
    except (httpx.HTTPError, ValueError, json.JSONDecodeError, AttributeError) as exc:
        logger.warning("Support OpenClaw reply failed: %s", exc)
        return None

    return _decision_from_payload(parsed, message=message, preset_key="supportclaw")


async def generate_support_decision(
    *,
    message: str,
    transcript: list[dict[str, str]],
    session_key: str,
    settings: Settings,
) -> SupportDecision:
    preset = _match_preset_support_reply(message)
    if preset:
        return preset

    openclaw_decision = await _ask_support_openclaw(
        message=message,
        transcript=transcript,
        session_key=session_key,
        settings=settings,
    )
    if openclaw_decision:
        return openclaw_decision

    ollama_decision = await _ask_ollama_support(
        message=message,
        transcript=transcript,
        settings=settings,
    )
    if ollama_decision:
        return ollama_decision

    return _decision(
        reply=(
            "I can route this to a human so it does not get lost. "
            "I’m opening a support ticket with the conversation context."
        ),
        category="general",
        preset_key="fallback_escalation",
        should_escalate=True,
        escalation_reason="unclassified_request",
        message=message,
    )


def _support_ticket_alert_message(*, ticket: SupportTicket, user: User) -> str:
    if ticket.category == "safety":
        # Who wrote and what they said stay in the app.
        return f"New safety ticket\nTicket: {ticket.id}\nRead it in the app."
    return "\n".join(
        [
            "New support ticket",
            f"Ticket: {ticket.id}",
            f"User: {user.display_name} <{user.email}>",
            f"Category: {ticket.category}",
            f"Reason: {ticket.escalation_reason or 'manual_review'}",
            f"Customer: {_truncate(ticket.customer_message, 400)}",
            f"Bot reply: {_truncate(ticket.bot_response or '(none)', 400)}",
        ]
    )


async def _send_telegram_support_alert(*, message: str, settings: Settings) -> bool:
    failure = await send_telegram(message, settings)
    if failure:
        logger.warning("Support ticket Telegram alert not sent: %s", failure)
    return not failure


async def _send_whatsapp_support_alert(*, message: str, settings: Settings) -> bool:
    phone_id = str(settings.whatsapp_phone_id or "").strip()
    token = str(settings.whatsapp_token or "").strip()
    recipient = str(settings.whatsapp_to or "").strip()
    api_version = str(settings.whatsapp_api_version or "v21.0").strip() or "v21.0"
    if not (phone_id and token and recipient):
        logger.info(
            "Skipping support ticket WhatsApp alert; WhatsApp is not configured."
        )
        return False

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"https://graph.facebook.com/{api_version}/{phone_id}/messages",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                },
                json={
                    "messaging_product": "whatsapp",
                    "to": recipient,
                    "type": "text",
                    "text": {"body": message},
                },
            )
        if response.is_error:
            logger.warning(
                "Support ticket WhatsApp alert failed with status %s",
                response.status_code,
            )
            return False
    except httpx.HTTPError as exc:
        logger.warning(
            "Support ticket WhatsApp alert failed: %s", exc.__class__.__name__
        )
        return False

    return True


async def notify_support_ticket(
    *,
    ticket: SupportTicket,
    user: User,
    settings: Settings,
) -> bool:
    message = _support_ticket_alert_message(ticket=ticket, user=user)
    alert_sent = await _send_whatsapp_support_alert(message=message, settings=settings)
    alert_sent = (
        await _send_telegram_support_alert(message=message, settings=settings)
        or alert_sent
    )

    return alert_sent


def user_can_view_operator_queue(*, user: User, settings: Settings) -> bool:
    return user.email.strip().lower() in settings.support_operator_email_list
