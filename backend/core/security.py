import hashlib
import time
from typing import Optional

from .config import settings


async def check_rate_limit(redis_client, key: str) -> bool:
    """Returns True if request is allowed, False if rate limited. Use with redis.asyncio."""
    now = int(time.time())
    window_key = f"rate:{key}:{now // settings.RATE_LIMIT_WINDOW_SECONDS}"
    pipe = redis_client.pipeline()
    pipe.incr(window_key)
    pipe.expire(window_key, settings.RATE_LIMIT_WINDOW_SECONDS * 2)
    results = await pipe.execute()
    return results[0] <= settings.RATE_LIMIT_REQUESTS


def get_client_key(identifier: str) -> str:
    """Derive rate limit key from client (e.g. IP or fixed key when no auth)."""
    return hashlib.sha256(identifier.encode()).hexdigest()[:32]


def sign_s3_key(key: str, expiry: Optional[int] = None) -> str:
    """Placeholder for signed URL generation; actual signing in s3 service."""
    return key
