from typing import Optional, List
from uuid import UUID

from sqlalchemy import select, desc, func
from sqlalchemy.ext.asyncio import AsyncSession

from backend.models.project import Project, Asset, JobStatus
from backend.schemas.project import ProjectResponse, AssetResponse, JobStatusResponse, ProjectListItem
from backend.core.websocket import ws_manager


class ProjectService:
    @staticmethod
    async def create_project(
        db: AsyncSession,
        original_prompt: str,
        mode: str,
        style: Optional[str] = None,
        render_preset: Optional[str] = None,
        parent_project_id: Optional[UUID] = None,
    ) -> Project:
        project = Project(
            original_prompt=original_prompt,
            mode=mode,
            style=style,
            render_preset=render_preset,
            parent_project_id=parent_project_id,
        )
        db.add(project)
        await db.flush()
        job = JobStatus(project_id=project.id, current_stage="pending", progress_percent=0)
        db.add(job)
        await db.commit()
        await db.refresh(project)
        return project

    @staticmethod
    async def get_project(db: AsyncSession, project_id: UUID) -> Optional[Project]:
        result = await db.execute(select(Project).where(Project.id == project_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_project_with_relations(db: AsyncSession, project_id: UUID) -> Optional[ProjectResponse]:
        result = await db.execute(
            select(Project).where(Project.id == project_id)
        )
        project = result.scalar_one_or_none()
        if not project:
            return None
        assets_result = await db.execute(select(Asset).where(Asset.project_id == project_id).order_by(Asset.created_at))
        assets = assets_result.scalars().all()
        job_result = await db.execute(
            select(JobStatus).where(JobStatus.project_id == project_id).order_by(desc(JobStatus.updated_at)).limit(1)
        )
        job = job_result.scalar_one_or_none()
        return ProjectResponse(
            id=project.id,
            parent_project_id=project.parent_project_id,
            original_prompt=project.original_prompt,
            mode=project.mode,
            style=project.style,
            render_preset=project.render_preset,
            created_at=project.created_at,
            assets=[AssetResponse.model_validate(a) for a in assets],
            job_status=JobStatusResponse.model_validate(job) if job else None,
        )

    @staticmethod
    async def update_job_status(
        db: AsyncSession,
        project_id: UUID,
        current_stage: str,
        progress_percent: int,
    ) -> None:
        result = await db.execute(select(JobStatus).where(JobStatus.project_id == project_id).limit(1))
        job = result.scalar_one_or_none()
        if job:
            job.current_stage = current_stage
            job.progress_percent = progress_percent
            await db.commit()
        await ws_manager.broadcast(project_id, {"stage": current_stage, "progress": progress_percent})

    @staticmethod
    async def add_asset(
        db: AsyncSession,
        project_id: UUID,
        asset_type: str,
        url: str,
        metadata: Optional[dict] = None,
    ) -> Asset:
        asset = Asset(project_id=project_id, type=asset_type, url=url, metadata=metadata or {})
        db.add(asset)
        await db.commit()
        await db.refresh(asset)
        return asset

    @staticmethod
    async def list_projects(
        db: AsyncSession,
        search: Optional[str] = None,
        mode: Optional[str] = None,
        style: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[List[ProjectListItem], int]:
        q = select(Project).order_by(desc(Project.created_at))
        count_q = select(func.count()).select_from(Project)
        if search:
            like = f"%{search}%"
            q = q.where(Project.original_prompt.ilike(like))
            count_q = count_q.where(Project.original_prompt.ilike(like))
        if mode:
            q = q.where(Project.mode == mode)
            count_q = count_q.where(Project.mode == mode)
        if style:
            q = q.where(Project.style == style)
            count_q = count_q.where(Project.style == style)
        total = (await db.execute(count_q)).scalar() or 0
        q = q.offset(skip).limit(limit)
        result = await db.execute(q)
        projects = result.scalars().all()
        items = []
        for p in projects:
            thumb = None
            job_stage = None
            job_progress = None
            ar = await db.execute(select(Asset).where(Asset.project_id == p.id).limit(5))
            assets = list(ar.scalars().all())
            for a in assets:
                if a.type == "render" and not thumb:
                    thumb = a.url
                    break
                if a.type == "glb" and not thumb:
                    thumb = a.url
            jr = await db.execute(
                select(JobStatus).where(JobStatus.project_id == p.id).order_by(desc(JobStatus.updated_at)).limit(1)
            )
            j = jr.scalar_one_or_none()
            if j:
                job_stage = j.current_stage
                job_progress = j.progress_percent
            items.append(
                ProjectListItem(
                    id=p.id,
                    original_prompt=p.original_prompt[:200] + ("..." if len(p.original_prompt) > 200 else ""),
                    mode=p.mode,
                    style=p.style,
                    created_at=p.created_at,
                    thumbnail_url=thumb,
                    latest_progress=job_progress,
                    latest_stage=job_stage,
                )
            )
        return items, total


project_service = ProjectService()
