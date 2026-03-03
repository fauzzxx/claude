import asyncio
import logging

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.core.config import settings
from backend.routers import api_router, ws_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not settings.LOCAL_DEV:
        import redis.asyncio as redis
        from backend.core.redis_pubsub import redis_ws_forwarder
        from backend.db.session import init_db
        await init_db()
        redis_client = redis.from_url(settings.REDIS_URL)
        app.state.redis = redis_client
        task = asyncio.create_task(redis_ws_forwarder())
        yield
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass
        await redis_client.close()
    else:
        app.state.redis = None
        yield


app = FastAPI(
    title=settings.APP_NAME,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(ws_router)

if settings.LOCAL_DEV:
    from pathlib import Path
    from fastapi.staticfiles import StaticFiles
    _uploads_path = Path(__file__).resolve().parent.parent / "uploads"
    _uploads_path.mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=str(_uploads_path)), name="uploads")


@app.get("/health")
async def health():
    return {"status": "ok"}
