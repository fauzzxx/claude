import json
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.workers.celery_app import celery_app
from backend.core.config import settings
from backend.db.session import sync_engine, SyncSessionLocal
from backend.models.project import JobStatus

REDIS_WS_CHANNEL_PREFIX = "ws_broadcast:"


def get_sync_session() -> Session:
    return SyncSessionLocal()


@celery_app.task(bind=True)
def subscribe_blender_and_forward(self, project_id: str) -> None:
    """Subscribe to Blender WebSocket and update DB + Redis for WS broadcast."""
    import asyncio
    import redis
    from backend.services.blender_client import blender_client

    async def run() -> None:
        r = redis.from_url(settings.REDIS_URL)

        def on_update(stage: str, progress: int) -> None:
            session = get_sync_session()
            try:
                job = session.query(JobStatus).filter(JobStatus.project_id == UUID(project_id)).first()
                if job:
                    job.current_stage = stage
                    job.progress_percent = min(100, max(0, progress))
                    session.commit()
                r.publish(f"{REDIS_WS_CHANNEL_PREFIX}{project_id}", json.dumps({"stage": stage, "progress": progress}))
            finally:
                session.close()

        await blender_client.stream_updates(UUID(project_id), on_update)

    asyncio.run(run())
