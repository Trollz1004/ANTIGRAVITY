"""Which member each live connection belongs to, so it can end with the session."""

import uuid
from weakref import WeakKeyDictionary

from fastapi import WebSocket, status

# A connection leaves this by itself once nothing else holds it.
_member_of: WeakKeyDictionary[WebSocket, uuid.UUID] = WeakKeyDictionary()


def remember_live_connection(websocket: WebSocket, user_id: uuid.UUID) -> None:
    _member_of[websocket] = user_id


async def close_live_connections(user_id: uuid.UUID) -> None:
    for websocket, member_id in list(_member_of.items()):
        if member_id != user_id:
            continue
        try:
            await websocket.close(
                code=status.WS_1008_POLICY_VIOLATION, reason="Please sign in again"
            )
        except Exception:  # Already closed.
            continue
