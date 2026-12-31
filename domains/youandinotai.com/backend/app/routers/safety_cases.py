"""Public picture-removal requests, and the operator's safety case desk."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import is_founder_or_admin, require_founder_or_admin
from app.config import get_settings
from app.database import get_db
from app.live_connections import close_live_connections
from app.models import (
    Comment,
    Message,
    Post,
    Profile,
    SafetyCase,
    SupportTicket,
    User,
    UserReport,
    VerificationEvent,
)
from app.rate_limit_redis import enforce_route_rate_limit
from app.safety_cases import CHILD_SAFETY_FIRST, open_case, other_case_hiding
from app.verification_service import BOT_SHIELD_CENTS, has_completed_payment

router = APIRouter(prefix="/safety")

REMOVED = "[Removed after a safety review]"
NCMEC_HOLD = timedelta(days=366)
SEARCH_LIMIT = 20


def _text(limit: int, minimum: int = 1):
    return Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=minimum, max_length=limit),
    ]


class RemovalRequest(BaseModel):
    # The typed name is the requester's signature.
    full_name: _text(200)
    contact: _text(255, 5)
    location: _text(2000)
    statement: _text(2000, 0) = ""
    for_someone_else: bool = False
    under_18: bool = False
    good_faith: Literal[True]


class RemovalStatus(BaseModel):
    request_number: str
    status: str
    outcome: str | None
    received_at: datetime
    due_at: datetime | None
    closed_at: datetime | None


class CaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    number: str
    kind: str
    category: str
    status: str
    outcome: str | None
    subject_user_id: uuid.UUID | None
    contact: str | None
    details: dict
    snapshot: dict
    actions: list
    account_hidden: bool
    ncmec_report_number: str | None
    hold_until: datetime | None
    created_at: datetime
    due_at: datetime | None
    closed_at: datetime | None


class HideAccount(BaseModel):
    action: Literal["hide_account"]
    user_id: uuid.UUID | None = None


class RestoreAccount(BaseModel):
    action: Literal["restore_account"]


class RemoveContent(BaseModel):
    action: Literal["remove_content"]
    content_type: Literal["post", "comment", "message", "photos"]
    # For photos this is the member's id.
    content_id: uuid.UUID


class RecordReport(BaseModel):
    action: Literal["record_ncmec_report"]
    report_number: _text(64)


class CloseCase(BaseModel):
    action: Literal["close"]
    outcome: Literal["removed", "account_hidden", "not_found", "no_violation"]


CaseAction = Annotated[
    HideAccount | RestoreAccount | RemoveContent | RecordReport | CloseCase,
    Field(discriminator="action"),
]


def _utc(value: datetime | None) -> datetime | None:
    """SQLite drops the zone; everything stored here is UTC."""
    return value.replace(tzinfo=timezone.utc) if value and not value.tzinfo else value


def _status(case: SafetyCase) -> RemovalStatus:
    return RemovalStatus(
        request_number=case.number,
        status=case.status,
        outcome=case.outcome,
        received_at=_utc(case.created_at),
        due_at=_utc(case.due_at),
        closed_at=_utc(case.closed_at),
    )


async def _limit(request: Request, bucket: str, limit: int) -> None:
    await enforce_route_rate_limit(
        request,
        bucket=bucket,
        limit=limit,
        window_seconds=get_settings().redis_rate_limit_window,
    )


@router.post(
    "/removal-requests",
    response_model=RemovalStatus,
    status_code=status.HTTP_201_CREATED,
)
async def request_removal(
    request: Request, payload: RemovalRequest, db: AsyncSession = Depends(get_db)
) -> RemovalStatus:
    """Ask for an intimate picture or video to be taken down. No account needed."""
    await _limit(request, "safety:removal", 5)
    case = open_case(
        db,
        kind="removal_request",
        category="minor_safety" if payload.under_18 else "intimate_image",
        contact=payload.contact,
        details=payload.model_dump(exclude={"contact"}),
    )
    await db.commit()
    return _status(case)


@router.get("/removal-requests/{number}", response_model=RemovalStatus)
async def removal_status(
    number: str, request: Request, db: AsyncSession = Depends(get_db)
) -> RemovalStatus:
    await _limit(request, "safety:removal-status", 20)
    case = await db.scalar(
        select(SafetyCase).where(
            SafetyCase.number == number.strip().upper(),
            SafetyCase.kind == "removal_request",
        )
    )
    if not case:
        raise HTTPException(status_code=404, detail="Request number not found")
    return _status(case)


# ── Operator ──


@router.get("/cases", response_model=list[CaseResponse])
async def list_cases(
    case_status: Literal["open", "closed"] = Query("open", alias="status"),
    offset: int = Query(0, ge=0),
    _operator: User = Depends(require_founder_or_admin),
    db: AsyncSession = Depends(get_db),
):
    order = (
        (CHILD_SAFETY_FIRST, SafetyCase.created_at)
        if case_status == "open"
        else (SafetyCase.closed_at.desc(),)
    )
    return (
        await db.scalars(
            select(SafetyCase)
            .where(SafetyCase.status == case_status)
            .order_by(*order, SafetyCase.id)
            .offset(offset)
            .limit(100)
        )
    ).all()


@router.get("/cases/search")
async def search(
    q: str = Query(min_length=2, max_length=200),
    _operator: User = Depends(require_founder_or_admin),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Find a member, or something public they wrote. Private messages are not searched."""
    q = q.strip()
    members = (
        await db.scalars(
            select(User)
            .where(
                or_(
                    User.display_name.icontains(q, autoescape=True),
                    User.email.icontains(q, autoescape=True),
                )
            )
            .limit(SEARCH_LIMIT)
        )
    ).all()
    photo_owners = set(
        (
            await db.scalars(
                select(Profile.user_id).where(
                    Profile.user_id.in_([m.id for m in members]),
                )
            )
        ).all()
    )
    posts = (
        await db.scalars(
            select(Post)
            .where(
                or_(
                    Post.title.icontains(q, autoescape=True),
                    Post.body.icontains(q, autoescape=True),
                )
            )
            .order_by(Post.created_at.desc())
            .limit(SEARCH_LIMIT)
        )
    ).all()
    comments = (
        await db.scalars(
            select(Comment)
            .where(Comment.body.icontains(q, autoescape=True))
            .order_by(Comment.created_at.desc())
            .limit(SEARCH_LIMIT)
        )
    ).all()
    return {
        "members": [
            {
                "id": str(m.id),
                "display_name": m.display_name,
                "email": m.email,
                "hidden": not m.is_active,
                "has_profile": m.id in photo_owners,
            }
            for m in members
        ],
        "content": [
            {"type": "post", "id": str(p.id), "title": p.title, "body": p.body}
            for p in posts
        ]
        + [
            {"type": "comment", "id": str(c.id), "title": None, "body": c.body}
            for c in comments
        ],
    }


async def _hide_account(db: AsyncSession, case: SafetyCase, payload: HideAccount):
    user_id = payload.user_id or case.subject_user_id
    if case.account_hidden:
        if user_id != case.subject_user_id:
            raise HTTPException(409, "This case already hides another account")
        return
    held = case.category == "minor_safety" or case.hold_until
    if held and case.subject_user_id not in (None, user_id):
        # The records hold follows the case's member, so it can't move.
        raise HTTPException(409, "This case is about another account")
    target = await db.get(User, user_id, with_for_update=True) if user_id else None
    if not target:
        raise HTTPException(404, "Account not found")
    if is_founder_or_admin(target):
        raise HTTPException(400, "An operator account cannot be hidden")
    # Every member-facing list already leaves out accounts without the badge,
    # so clearing it hides the account everywhere. Restoring puts it back.
    earlier = await other_case_hiding(db, target.id)
    before = (
        earlier.details["before_hiding"]
        if earlier
        else {"active": target.is_active, "badge": target.bot_shield_verified}
    )
    case.details = {**case.details, "before_hiding": before}
    case.subject_user_id = target.id
    case.account_hidden = True
    target.is_active = False
    target.bot_shield_verified = False


async def _restore_account(db: AsyncSession, case: SafetyCase):
    if not case.account_hidden:
        raise HTTPException(409, "This case is not hiding an account")
    case.account_hidden = False
    target = await db.get(User, case.subject_user_id, with_for_update=True)
    if target and not await other_case_hiding(db, target.id, except_case=case.id):
        before = case.details["before_hiding"]
        target.is_active = before["active"]
        paid_back = await db.scalar(
            select(VerificationEvent.id)
            .where(
                VerificationEvent.user_id == target.id,
                VerificationEvent.challenge_type == "payment",
                VerificationEvent.status == "refunded",
                VerificationEvent.amount_cents == BOT_SHIELD_CENTS,
            )
            .limit(1)
        )
        # A $1 refunded in the meantime ends the badge, unless another holds it.
        target.bot_shield_verified = before["badge"] and (
            paid_back is None or await has_completed_payment(db, target.id)
        )


async def _remove_content(db: AsyncSession, case: SafetyCase, payload: RemoveContent):
    original: dict = {"type": payload.content_type, "id": str(payload.content_id)}
    if payload.content_type == "photos":
        profile = await db.scalar(
            select(Profile).where(Profile.user_id == payload.content_id)
        )
        if not profile:
            raise HTTPException(404, "Profile not found")
        owner = profile.user_id
        taken = set(profile.photos or [])
        original["photos"] = {}
        # The same picture may be on other profiles. Take down every copy.
        for item in (await db.scalars(select(Profile))).all() if taken else []:
            copies = [p for p in item.photos or [] if p in taken]
            if copies:
                original["photos"][str(item.user_id)] = copies
                item.photos = [p for p in item.photos if p not in taken]
        if not taken:
            return
    else:
        model, field, author = {
            "post": (Post, "body", "author_id"),
            "comment": (Comment, "body", "author_id"),
            "message": (Message, "content", "sender_id"),
        }[payload.content_type]
        row = await db.get(model, payload.content_id)
        if not row:
            raise HTTPException(404, "Content not found")
        if getattr(row, field) == REMOVED:
            return
        owner = getattr(row, author)
        original["body"] = getattr(row, field)
        setattr(row, field, REMOVED)
        if payload.content_type == "post":
            original["title"] = row.title
            row.title = REMOVED
    original["author_id"] = str(owner)
    case.subject_user_id = case.subject_user_id or owner
    case.snapshot = {
        **case.snapshot,
        "removed": [*case.snapshot.get("removed", []), original],
    }


@router.post("/cases/{case_id}/actions", response_model=CaseResponse)
async def act_on_case(
    case_id: uuid.UUID,
    payload: CaseAction,
    operator: User = Depends(require_founder_or_admin),
    db: AsyncSession = Depends(get_db),
):
    case = await db.get(SafetyCase, case_id, with_for_update=True)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    now = datetime.now(timezone.utc)
    if isinstance(payload, HideAccount):
        await _hide_account(db, case, payload)
    elif isinstance(payload, RestoreAccount):
        await _restore_account(db, case)
    elif isinstance(payload, RemoveContent):
        await _remove_content(db, case, payload)
    elif isinstance(payload, RecordReport):
        case.ncmec_report_number = payload.report_number
        case.hold_until = now + NCMEC_HOLD
    else:
        case.status = "closed"
        case.outcome = payload.outcome
        case.closed_at = now
        # The support tickets that came in with it are answered too.
        for ticket_id in case.details.get("ticket_ids", []):
            ticket = await db.get(SupportTicket, uuid.UUID(ticket_id))
            if ticket:
                ticket.status = "closed"
        if report_id := case.details.get("report_id"):
            report = await db.get(UserReport, uuid.UUID(report_id))
            if report:
                report.status = "closed"
    case.actions = [
        *case.actions,
        {
            **payload.model_dump(mode="json", exclude_none=True),
            "at": now.isoformat(),
            "by": str(operator.id),
        },
    ]
    await db.commit()
    if isinstance(payload, HideAccount):
        await close_live_connections(case.subject_user_id)
    return case
