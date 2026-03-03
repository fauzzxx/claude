"""
In-memory store for local-only mode (no database, no Redis, no Celery).
Data is lost on process restart.
"""
from datetime import datetime, timezone
from typing import Optional, List
from uuid import UUID, uuid4

from backend.schemas.project import (
    ProjectResponse,
    AssetResponse,
    JobStatusResponse,
    ProjectListItem,
)
from backend.core.websocket import ws_manager


def _now() -> datetime:
    return datetime.now(timezone.utc)


# In-memory storage
_projects: dict[UUID, dict] = {}
_assets: list[dict] = []
_job_status: dict[UUID, dict] = {}


def _project_to_item(project_id: UUID, p: dict) -> ProjectListItem:
    thumb = None
    job = _job_status.get(project_id)
    for a in _assets:
        if a["project_id"] == project_id and a["type"] in ("render", "glb") and not thumb:
            thumb = a["url"]
            break
    return ProjectListItem(
        id=project_id,
        original_prompt=(p["original_prompt"][:200] + "...") if len(p["original_prompt"]) > 200 else p["original_prompt"],
        mode=p["mode"],
        style=p.get("style"),
        created_at=p["created_at"],
        thumbnail_url=thumb,
        latest_progress=job["progress_percent"] if job else None,
        latest_stage=job["current_stage"] if job else None,
    )


async def memory_create_project(
    original_prompt: str,
    mode: str,
    style: Optional[str] = None,
    render_preset: Optional[str] = None,
    parent_project_id: Optional[UUID] = None,
) -> UUID:
    project_id = uuid4()
    _projects[project_id] = {
        "id": project_id,
        "parent_project_id": parent_project_id,
        "original_prompt": original_prompt,
        "mode": mode,
        "style": style,
        "render_preset": render_preset,
        "created_at": _now(),
    }
    _job_status[project_id] = {
        "id": uuid4(),
        "project_id": project_id,
        "current_stage": "pending",
        "progress_percent": 0,
        "updated_at": _now(),
    }
    return project_id


async def memory_get_project(project_id: UUID) -> Optional[ProjectResponse]:
    p = _projects.get(project_id)
    if not p:
        return None
    assets = [a for a in _assets if a["project_id"] == project_id]
    job = _job_status.get(project_id)
    return ProjectResponse(
        id=p["id"],
        parent_project_id=p.get("parent_project_id"),
        original_prompt=p["original_prompt"],
        mode=p["mode"],
        style=p.get("style"),
        render_preset=p.get("render_preset"),
        created_at=p["created_at"],
        assets=[AssetResponse(
            id=a["id"],
            project_id=a["project_id"],
            type=a["type"],
            url=a["url"],
            metadata=a.get("metadata"),
            created_at=a["created_at"],
        ) for a in sorted(assets, key=lambda x: x["created_at"])],
        job_status=JobStatusResponse(
            id=job["id"],
            project_id=job["project_id"],
            current_stage=job["current_stage"],
            progress_percent=job["progress_percent"],
            updated_at=job["updated_at"],
        ) if job else None,
    )


async def memory_update_job_status(project_id: UUID, current_stage: str, progress_percent: int) -> None:
    if project_id in _job_status:
        _job_status[project_id]["current_stage"] = current_stage
        _job_status[project_id]["progress_percent"] = min(100, max(0, progress_percent))
        _job_status[project_id]["updated_at"] = _now()
    await ws_manager.broadcast(project_id, {"stage": current_stage, "progress": progress_percent})


async def memory_add_asset(project_id: UUID, asset_type: str, url: str, metadata: Optional[dict] = None) -> None:
    _assets.append({
        "id": uuid4(),
        "project_id": project_id,
        "type": asset_type,
        "url": url,
        "metadata": metadata or {},
        "created_at": _now(),
    })


async def memory_list_projects(
    search: Optional[str] = None,
    mode: Optional[str] = None,
    style: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> tuple[List[ProjectListItem], int]:
    items = []
    for project_id, p in list(_projects.items()):
        if search and search.lower() not in p["original_prompt"].lower():
            continue
        if mode and p["mode"] != mode:
            continue
        if style and p.get("style") != style:
            continue
        items.append(_project_to_item(project_id, p))
    items.sort(key=lambda x: x.created_at, reverse=True)
    total = len(items)
    items = items[skip : skip + limit]
    return items, total


def memory_get_project_ids() -> set:
    return set(_projects.keys())


async def run_local_mock_generation(project_id: UUID, prompt: str = "", mode: str = "", style: str = "", render_preset: str = "") -> None:
    """Simulate generation progress and add placeholder assets. If CLAUDE_AGENT_URL is set, send to Claude first."""
    import asyncio
    from backend.core.config import settings
    if settings.CLAUDE_AGENT_URL:
        try:
            import httpx
            async with httpx.AsyncClient(timeout=30.0) as client:
                await client.post(
                    f"{settings.CLAUDE_AGENT_URL.rstrip('/')}/generate",
                    json={
                        "project_id": str(project_id),
                        "prompt": prompt,
                        "mode": mode,
                        "style": style,
                        "render_preset": render_preset,
                    },
                )
        except Exception:
            pass
    stages = [
        ("preparing", 10),
        ("modeling", 30),
        ("rendering", 60),
        ("finalizing", 90),
        ("complete", 100),
    ]
    for stage, progress in stages:
        await memory_update_job_status(project_id, stage, progress)
        await asyncio.sleep(0.8)
    # Placeholder asset URLs (data or public placeholder)
    await memory_add_asset(
        project_id,
        "glb",
        "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Box/glTF/Box.gltf",
        {},
    )
    await memory_add_asset(
        project_id,
        "render",
        "https://placehold.co/800x600/1e1b4b/6366f1?text=Render+Preview",
        {},
    )
    await memory_update_job_status(project_id, "done", 100)
