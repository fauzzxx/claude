import asyncio
import json
from typing import Dict, Set
from uuid import UUID

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self._connections: Dict[UUID, Set[WebSocket]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, project_id: UUID) -> None:
        await websocket.accept()
        async with self._lock:
            if project_id not in self._connections:
                self._connections[project_id] = set()
            self._connections[project_id].add(websocket)

    async def disconnect(self, websocket: WebSocket, project_id: UUID) -> None:
        async with self._lock:
            if project_id in self._connections:
                self._connections[project_id].discard(websocket)
                if not self._connections[project_id]:
                    del self._connections[project_id]

    async def broadcast(self, project_id: UUID, message: dict) -> None:
        async with self._lock:
            sockets = list(self._connections.get(project_id, set()))
        payload = json.dumps(message)
        for ws in sockets:
            try:
                await ws.send_text(payload)
            except Exception:
                pass


ws_manager = ConnectionManager()
