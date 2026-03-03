import asyncio
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from backend.core.config import settings
from backend.db.session import get_db_optional
from backend.schemas.project import (
    GenerateRequest,
    GenerateResponse,
    ModifyRequest,
    ProjectResponse,
    ProjectListResponse,
)
from backend.services.project_service import project_service
from backend.services.blender_client import blender_client
from backend.services.memory_store import (
    memory_create_project,
    memory_get_project,
    memory_list_projects,
    run_local_mock_generation,
)
from backend.workers.tasks import subscribe_blender_and_forward
from backend.core.security import check_rate_limit, get_client_key

router = APIRouter()


@router.post("/generate", response_model=GenerateResponse)
async def generate(
    body: GenerateRequest,
    request: Request,
    db: Optional[AsyncSession] = Depends(get_db_optional),
):
    if settings.LOCAL_DEV:
        project_id = await memory_create_project(
            original_prompt=body.prompt,
            mode=body.mode,
            style=body.style,
            render_preset=body.render_preset,
        )
        asyncio.create_task(run_local_mock_generation(
            project_id,
            prompt=body.prompt,
            mode=body.mode,
            style=body.style or "",
            render_preset=body.render_preset or "",
        ))
        return GenerateResponse(project_id=project_id)
    redis_client = getattr(request.app.state, "redis", None)
    if redis_client:
        key = get_client_key(request.client.host if request.client else "anon")
        if not await check_rate_limit(redis_client, key):
            raise HTTPException(status_code=429, detail="Too many requests")
    assert db is not None
    project = await project_service.create_project(
        db=db,
        original_prompt=body.prompt,
        mode=body.mode,
        style=body.style,
        render_preset=body.render_preset,
    )
    try:
        await blender_client.start_generation(
            project_id=str(project.id),
            prompt=body.prompt,
            mode=body.mode,
            style=body.style,
            render_preset=body.render_preset,
        )
    except Exception as e:
        await project_service.update_job_status(db, project.id, "error", 0)
        raise HTTPException(status_code=502, detail=f"Blender service error: {e}")
    subscribe_blender_and_forward.delay(str(project.id))
    return GenerateResponse(project_id=project.id)


@router.post("/{project_id}/modify", response_model=GenerateResponse)
async def modify(
    project_id: UUID,
    body: ModifyRequest,
    request: Request,
    db: Optional[AsyncSession] = Depends(get_db_optional),
):
    if settings.LOCAL_DEV:
        existing = await memory_get_project(project_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Project not found")
        new_id = await memory_create_project(
            original_prompt=body.modification_prompt,
            mode=existing.mode,
            style=existing.style,
            render_preset=existing.render_preset,
            parent_project_id=project_id,
        )
        asyncio.create_task(run_local_mock_generation(
            new_id,
            prompt=body.modification_prompt,
            mode=existing.mode,
            style=existing.style or "",
            render_preset=existing.render_preset or "",
        ))
        return GenerateResponse(project_id=new_id)
    redis_client = getattr(request.app.state, "redis", None)
    if redis_client:
        key = get_client_key(request.client.host if request.client else "anon")
        if not await check_rate_limit(redis_client, key):
            raise HTTPException(status_code=429, detail="Too many requests")
    assert db is not None
    project = await project_service.get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    new_project = await project_service.create_project(
        db=db,
        original_prompt=body.modification_prompt,
        mode=project.mode,
        style=project.style,
        render_preset=project.render_preset,
        parent_project_id=project.id,
    )
    try:
        await blender_client.start_generation(
            project_id=str(new_project.id),
            prompt=body.modification_prompt,
            mode=project.mode,
            style=project.style,
            render_preset=project.render_preset,
        )
    except Exception as e:
        await project_service.update_job_status(db, new_project.id, "error", 0)
        raise HTTPException(status_code=502, detail=f"Blender service error: {e}")
    subscribe_blender_and_forward.delay(str(new_project.id))
    return GenerateResponse(project_id=new_project.id)


@router.get("", response_model=ProjectListResponse)
async def list_projects(
    search: Optional[str] = None,
    mode: Optional[str] = None,
    style: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    db: Optional[AsyncSession] = Depends(get_db_optional),
):
    if settings.LOCAL_DEV:
        items, total = await memory_list_projects(search=search, mode=mode, style=style, skip=skip, limit=limit)
        return ProjectListResponse(projects=items, total=total)
    assert db is not None
    items, total = await project_service.list_projects(
        db, search=search, mode=mode, style=style, skip=skip, limit=limit
    )
    return ProjectListResponse(projects=items, total=total)


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    db: Optional[AsyncSession] = Depends(get_db_optional),
):
    if settings.LOCAL_DEV:
        project = await memory_get_project(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project
    assert db is not None
    project = await project_service.get_project_with_relations(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project
