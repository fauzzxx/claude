import asyncio
import json
from typing import Any, AsyncIterator, Callable, Optional
from uuid import UUID

import httpx
from websockets.asyncio.client import connect as ws_connect

from backend.core.config import settings


class BlenderClient:
    def __init__(self) -> None:
        self.base_url = settings.BLENDER_REST_URL.rstrip("/")
        self.ws_url = settings.BLENDER_WS_URL.rstrip("/")

    async def start_generation(
        self,
        project_id: str,
        prompt: str,
        mode: str,
        style: Optional[str] = None,
        render_preset: Optional[str] = None,
        image_url: Optional[str] = None,
    ) -> dict[str, Any]:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{self.base_url}/generate",
                json={
                    "project_id": project_id,
                    "prompt": prompt,
                    "mode": mode,
                    "style": style or "",
                    "render_preset": render_preset or "",
                    "image_url": image_url,
                },
            )
            resp.raise_for_status()
            return resp.json()

    async def stream_updates(
        self,
        project_id: str,
        on_update: Callable[[str, int], None],
    ) -> None:
        uri = f"{self.ws_url}/projects/{project_id}"
        try:
            async with ws_connect(uri) as ws:
                async for message in ws:
                    try:
                        data = json.loads(message)
                        stage = data.get("stage", "unknown")
                        progress = int(data.get("progress", 0))
                        on_update(stage, progress)
                    except (json.JSONDecodeError, TypeError):
                        continue
        except Exception:
            pass


blender_client = BlenderClient()
