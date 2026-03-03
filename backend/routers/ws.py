from uuid import UUID

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from backend.core.websocket import ws_manager

router = APIRouter()


@router.websocket("/projects/{project_id}")
async def websocket_progress(websocket: WebSocket, project_id: UUID):
    await ws_manager.connect(websocket, project_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        await ws_manager.disconnect(websocket, project_id)
