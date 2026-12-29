from typing import Annotated

from fastapi import Depends, HTTPException, Query, WebSocket, WebSocketException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import load_session_user
from app.database import get_db
from app.live_connections import remember_live_connection
from app.models import User


async def get_current_websocket_user(
    websocket: WebSocket,
    token: Annotated[str, Query(alias="token")],
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        user = await load_session_user(db, token)
    except HTTPException as exc:
        raise WebSocketException(
            code=status.WS_1008_POLICY_VIOLATION, reason=str(exc.detail)
        ) from exc
    remember_live_connection(websocket, user.id)
    # The dependency lives as long as the socket does, so give the database
    # connection back now. The user's loaded columns stay readable.
    await db.close()
    return user
