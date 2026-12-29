from typing import Annotated

from fastapi import Depends, HTTPException, Query, WebSocket, WebSocketException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import load_session_user
from app.database import get_db
from app.models import User


async def get_current_websocket_user(
    websocket: WebSocket,
    token: Annotated[str, Query(alias="token")],
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        return await load_session_user(db, token)
    except HTTPException as exc:
        raise WebSocketException(
            code=status.WS_1008_POLICY_VIOLATION, reason=str(exc.detail)
        ) from exc
