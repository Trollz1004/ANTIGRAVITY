"""Messaging router — REST + WebSocket for real-time chat."""

import json
import uuid
from collections import defaultdict
from datetime import datetime

from fastapi import (
    APIRouter,
    Depends,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_verified_profile
from app.database import SessionLocal, get_db
from app.dependencies.websocket_auth import get_current_websocket_user
from app.error_responses import bad_request, forbidden, not_found
from app.models import Match, Message, User
from app.moderation import has_block_relationship
from app.schemas import MessageResponse, MessageSendRequest

router = APIRouter()

# In-memory WebSocket connections keyed by match_id
# For production, replace with Redis pub/sub
_connections: dict[str, list[WebSocket]] = defaultdict(list)


@router.get("/messages/{match_id}", response_model=list[MessageResponse])
async def get_messages(
    match_id: uuid.UUID,
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
    before: datetime | None = None,
    limit: int = 50,
) -> list[MessageResponse]:
    # Verify user is part of this match
    match = await db.get(Match, match_id)
    if not match or (match.user_a != user.id and match.user_b != user.id):
        raise not_found(message="Match not found")
    other_id = match.user_b if match.user_a == user.id else match.user_a
    if await has_block_relationship(db, user_a=user.id, user_b=other_id):
        raise forbidden(message="Conversation unavailable due to safety settings")

    query = select(Message).where(Message.match_id == match_id)
    if before is not None:
        query = query.where(Message.created_at < before)
    query = query.order_by(Message.created_at.desc()).limit(limit)

    messages = (await db.scalars(query)).all()

    return [
        MessageResponse(
            id=msg.id,
            sender_id=msg.sender_id,
            content=msg.content,
            read_at=msg.read_at,
            created_at=msg.created_at,
        )
        for msg in reversed(messages)  # Return oldest-first for display
    ]


@router.post("/messages/{match_id}", response_model=MessageResponse, status_code=201)
async def send_message(
    match_id: uuid.UUID,
    payload: MessageSendRequest,
    user: User = Depends(require_verified_profile),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    match = await db.get(Match, match_id)
    if not match or (match.user_a != user.id and match.user_b != user.id):
        raise not_found(message="Match not found")
    other_id = match.user_b if match.user_a == user.id else match.user_a
    if await has_block_relationship(db, user_a=user.id, user_b=other_id):
        raise forbidden(message="Conversation unavailable due to safety settings")
    if match.status != "active":
        raise bad_request(message="Match is not active")

    # require_verified_profile only checked the sender. Legacy matches formed
    # before this gate (or before the other side lost verified status) can
    # still pair a verified sender with an unverified recipient — close those
    # conversations rather than let a verified member keep messaging into one.
    # Checks the canonical User.bot_shield_verified flag, not the
    # Profile.verified mirror (see require_verified_profile).
    other_verified = await db.scalar(
        select(User.bot_shield_verified).where(User.id == other_id)
    )
    if not other_verified:
        raise forbidden(
            message="Conversation unavailable — the other member is not verified"
        )

    msg = Message(
        id=uuid.uuid4(),
        match_id=match_id,
        sender_id=user.id,
        content=payload.content,
    )
    db.add(msg)
    match.last_message_at = func.now()
    await db.commit()
    await db.refresh(msg)

    # Broadcast to WebSocket connections
    ws_data = json.dumps(
        {
            "type": "message",
            "id": str(msg.id),
            "sender_id": str(msg.sender_id),
            "content": msg.content,
            "created_at": msg.created_at.isoformat(),
        }
    )
    for ws in _connections.get(str(match_id), []):
        try:
            await ws.send_text(ws_data)
        except Exception:
            pass

    return MessageResponse(
        id=msg.id,
        sender_id=msg.sender_id,
        content=msg.content,
        read_at=msg.read_at,
        created_at=msg.created_at,
    )


async def _chat_refusal(
    db: AsyncSession, *, match_id: uuid.UUID, user_id: uuid.UUID
) -> str | None:
    """Why this member can't chat in this match right now, or None if they can.

    Follows the REST send_message rules. Verification is read from the canonical
    User.bot_shield_verified flag, not the Profile.verified mirror (see
    require_verified_profile).
    """
    match = await db.get(Match, match_id)
    if not match or user_id not in (match.user_a, match.user_b):
        return "Match not found"
    other_id = match.user_b if match.user_a == user_id else match.user_a
    sender = await db.get(User, user_id)
    if not sender or not sender.is_active:
        return "Account is inactive"
    if not sender.bot_shield_verified:
        return "Verification required"
    if match.status != "active" or await has_block_relationship(
        db, user_a=user_id, user_b=other_id
    ):
        return "Conversation unavailable"
    other = await db.get(User, other_id)
    if not other or not other.is_active or not other.bot_shield_verified:
        return "Conversation unavailable — the other member is not verified"
    return None


@router.websocket("/ws/chat/{match_id}")
async def websocket_chat(
    websocket: WebSocket,
    match_id: str,
    user: User = Depends(get_current_websocket_user),
):
    user_id = str(user.id)

    chat_match_id = uuid.UUID(match_id)

    async with SessionLocal() as db:
        refusal = await _chat_refusal(db, match_id=chat_match_id, user_id=user.id)
    if refusal:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason=refusal)
        return

    await websocket.accept()
    _connections[match_id].append(websocket)

    try:
        while True:
            data = await websocket.receive_text()
            msg_data = json.loads(data)

            if msg_data.get("type") == "message":
                # Save to DB
                async with SessionLocal() as db:
                    # Things can change while a chat is open, so every message
                    # goes through the same check as opening it did.
                    refusal = await _chat_refusal(
                        db, match_id=chat_match_id, user_id=user.id
                    )
                    if refusal:
                        await websocket.close(
                            code=status.WS_1008_POLICY_VIOLATION, reason=refusal
                        )
                        break
                    msg = Message(
                        id=uuid.uuid4(),
                        match_id=uuid.UUID(match_id),
                        sender_id=uuid.UUID(user_id),
                        content=msg_data["content"][:2000],
                    )
                    db.add(msg)
                    match_obj = await db.get(Match, uuid.UUID(match_id))
                    if match_obj:
                        match_obj.last_message_at = func.now()
                    await db.commit()
                    await db.refresh(msg)

                    broadcast = json.dumps(
                        {
                            "type": "message",
                            "id": str(msg.id),
                            "sender_id": user_id,
                            "content": msg.content,
                            "created_at": msg.created_at.isoformat(),
                        }
                    )

                # Broadcast to all connections in this match
                for ws in _connections[match_id]:
                    try:
                        await ws.send_text(broadcast)
                    except Exception:
                        pass

    except WebSocketDisconnect:
        pass
    finally:
        _connections[match_id].remove(websocket)
        if not _connections[match_id]:
            del _connections[match_id]
