import asyncio
import json
import logging
from uuid import UUID

import redis.asyncio as redis

from backend.core.config import settings
from backend.core.websocket import ws_manager

REDIS_WS_CHANNEL_PREFIX = "ws_broadcast:"
logger = logging.getLogger(__name__)


async def redis_ws_forwarder() -> None:
    """Subscribe to Redis ws_broadcast:* and forward to WebSocket manager."""
    r = redis.from_url(settings.REDIS_URL)
    pubsub = r.pubsub()
    await pubsub.psubscribe(f"{REDIS_WS_CHANNEL_PREFIX}*")
    try:
        async for message in pubsub.listen():
            if message["type"] != "pmessage":
                continue
            channel = message.get("channel", b"").decode() if isinstance(message.get("channel"), bytes) else ""
            data = message.get("data")
            if not channel or not data:
                continue
            try:
                project_id_str = channel.replace(REDIS_WS_CHANNEL_PREFIX, "")
                project_id = UUID(project_id_str)
                payload = json.loads(data) if isinstance(data, bytes) else json.loads(str(data))
                await ws_manager.broadcast(project_id, payload)
            except (ValueError, json.JSONDecodeError) as e:
                logger.warning("redis_ws_forwarder: %s", e)
    except asyncio.CancelledError:
        pass
    finally:
        await pubsub.unsubscribe()
        await r.close()
