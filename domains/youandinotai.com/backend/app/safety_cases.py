"""Safety case records: opening them, and the rules other modules ask about."""

from __future__ import annotations

import base64
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import and_, case, literal, or_, select, union
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Comment, Match, Message, Post, Profile, SafetyCase, User

REMOVAL_WINDOW = timedelta(hours=48)
MESSAGES_KEPT = 50
_AGE = (
    r"(1[0-7]|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)"
    r"(?! (years?|yrs?) (older|younger|sober|into|away|ago|in)\b)"
)
_PERSON_IS = (
    r"\b(i'?m|i am|(s?he|they|who|member|user|person|girl|boy)( ?is|'?s| ?are|'?re| was| were))"
    r"( only| just| actually| really| still| about)*"
)
# Someone says that they, or another member, are not an adult.
UNDER_18 = re.compile(
    r"\bminors?\b(?! (problem|issue|bug|glitch|thing|detail|change|error|question|typo|fix|point|league)s?\b)"
    r"|\bunder[- ]?(age|aged|18|eighteen)\b"
    rf"|{_PERSON_IS} {_AGE}(?=$|[.,!?;]| (and|but|so|on|years?|yrs?|yo|y/o)\b)"
    rf"|\b{_AGE}[ -]?(years?|yrs?)[ -]old\b|\b{_AGE} ?(yo|y/o)\b|\baged? {_AGE}(?=$|[^\w-])"
    rf"|{_PERSON_IS} in (junior |senior )?(high|middle|elementary) school\b"
    r"|(?<!my )\b(child|teen|teenager)\b.{0,20}\b(on (here|(this|the|your) (app|site))|account)\b",
    re.IGNORECASE,
)
_MINOR = re.compile(r"minor|child|under[\s-]?(age|18)", re.IGNORECASE)


# For ordering: child safety before everything else.
NEW_DETAILS = "new_details"
CHILD_SAFETY_FIRST = case((SafetyCase.category == "minor_safety", 0), else_=1)


def category_for(reason: str, details: str | None = None) -> str:
    """``reason`` is a short choice; ``details`` are the member's own sentences."""
    told = reason.replace("\u2019", "'")
    more = (details or "").replace("\u2019", "'")
    if _MINOR.search(told) or UNDER_18.search(told) or UNDER_18.search(more):
        return "minor_safety"
    return "other"


def open_case(db: AsyncSession, *, kind: str, **fields) -> SafetyCase:
    """Add a case to the session. The caller commits."""
    now = datetime.now(timezone.utc)
    record = SafetyCase(
        # 80 random bits: the number is the only key to the public status page.
        number="YA-" + base64.b32encode(secrets.token_bytes(10)).decode("ascii"),
        kind=kind,
        created_at=now,
        due_at=now + REMOVAL_WINDOW if kind == "removal_request" else None,
        **fields,
    )
    db.add(record)
    return record


async def add_support_message(
    db: AsyncSession, *, user: User, ticket_id: uuid.UUID, written: list[str]
) -> None:
    """Put what a member wrote to support in their open case, or open one.

    A child-safety message never waits inside an ordinary case.
    """
    category = category_for("\n".join(written))
    open_cases = await db.scalars(
        select(SafetyCase)
        .where(
            SafetyCase.kind == "user_report",
            SafetyCase.status == "open",
            SafetyCase.contact == user.email,
        )
        .order_by(CHILD_SAFETY_FIRST, SafetyCase.created_at)
        # Held until the commit, so an alert going out now is not marked as
        # covering words it was sent without.
        .with_for_update()
    )
    for record in open_cases:
        kept = record.details
        if kept.get("source") != "support_chat" or (
            category == "minor_safety" and record.category != category
        ):
            continue
        new = [text for text in written if text not in kept["details"]]
        record.details = {
            **kept,
            "details": "\n\n".join([kept["details"], *new]),
            "ticket_ids": [*kept["ticket_ids"], str(ticket_id)],
        }
        if new:
            # The operator hears about it again, by email too if Telegram is down.
            record.alerted_at = None
            now = datetime.now(timezone.utc).isoformat()
            record.actions = [*record.actions, {"action": NEW_DETAILS, "at": now}]
        return
    open_case(
        db,
        kind="user_report",
        category=category,
        contact=user.email,
        details={
            "reporter_id": str(user.id),
            "ticket_ids": [str(ticket_id)],
            "details": "\n".join(written),
            "source": "support_chat",
        },
    )


async def user_report_snapshot(
    db: AsyncSession, *, reporter: User, target: User
) -> dict:
    """The reported profile and the latest messages between the two members."""
    profile = await db.scalar(select(Profile).where(Profile.user_id == target.id))
    messages = (
        await db.scalars(
            select(Message)
            .join(Match, Match.id == Message.match_id)
            .where(
                or_(
                    and_(Match.user_a == reporter.id, Match.user_b == target.id),
                    and_(Match.user_a == target.id, Match.user_b == reporter.id),
                )
            )
            .order_by(Message.created_at.desc())
            .limit(MESSAGES_KEPT)
        )
    ).all()
    return {
        "member": {
            "id": str(target.id),
            "display_name": target.display_name,
            "email": target.email,
            "bio": profile.bio if profile else None,
            "photos": list(profile.photos or []) if profile else [],
        },
        "messages": [
            {
                "id": str(item.id),
                "from_reported_member": item.sender_id == target.id,
                "content": item.content,
                "sent_at": item.created_at.isoformat(),
            }
            for item in reversed(messages)
        ],
    }


def post_snapshot(post: Post, author: User | None) -> dict:
    return {
        "member": {
            "id": str(post.author_id),
            "display_name": author.display_name if author else None,
            "email": author.email if author else None,
        },
        "posts": [{"id": str(post.id), "title": post.title, "body": post.body}],
    }


async def other_case_hiding(
    db: AsyncSession, user_id: uuid.UUID, *, except_case: uuid.UUID | None = None
) -> SafetyCase | None:
    query = select(SafetyCase).where(
        SafetyCase.subject_user_id == user_id, SafetyCase.account_hidden.is_(True)
    )
    if except_case:
        query = query.where(SafetyCase.id != except_case)
    return (await db.scalars(query.limit(1))).first()


async def must_keep_account(db: AsyncSession, user_id: uuid.UUID) -> bool:
    """True while an open case or a records hold needs what the account holds.

    That covers the member, and anyone who wrote in the member's conversations
    or under their posts, because those words go when this account goes.
    """
    involved = union(
        select(literal(user_id, SafetyCase.subject_user_id.type)),
        select(Match.user_a).where(Match.user_b == user_id),
        select(Match.user_b).where(Match.user_a == user_id),
        select(Comment.author_id)
        .join(Post, Post.id == Comment.post_id)
        .where(Post.author_id == user_id),
    )
    held = await db.scalar(
        select(SafetyCase.id)
        .where(
            SafetyCase.subject_user_id.in_(involved),
            or_(
                SafetyCase.status == "open",
                SafetyCase.hold_until > datetime.now(timezone.utc),
            ),
        )
        .limit(1)
    )
    return held is not None
