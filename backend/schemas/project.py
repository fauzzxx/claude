from datetime import datetime
from typing import Optional, List, Any
from uuid import UUID

from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    mode: str = Field(..., pattern="^(text|image|voice)$")
    prompt: str = Field(..., min_length=1, max_length=10000)
    style: Optional[str] = Field(None, max_length=128)
    render_preset: Optional[str] = Field(None, max_length=128)


class ModifyRequest(BaseModel):
    modification_prompt: str = Field(..., min_length=1, max_length=5000)


class GenerateResponse(BaseModel):
    project_id: UUID


class AssetResponse(BaseModel):
    id: UUID
    project_id: UUID
    type: str
    url: str
    metadata: Optional[dict] = None
    created_at: datetime

    class Config:
        from_attributes = True


class JobStatusResponse(BaseModel):
    id: UUID
    project_id: UUID
    current_stage: str
    progress_percent: int
    updated_at: datetime

    class Config:
        from_attributes = True


class ProjectResponse(BaseModel):
    id: UUID
    parent_project_id: Optional[UUID] = None
    original_prompt: str
    mode: str
    style: Optional[str] = None
    render_preset: Optional[str] = None
    created_at: datetime
    assets: List[AssetResponse] = []
    job_status: Optional[JobStatusResponse] = None

    class Config:
        from_attributes = True


class ProjectListItem(BaseModel):
    id: UUID
    original_prompt: str
    mode: str
    style: Optional[str] = None
    created_at: datetime
    thumbnail_url: Optional[str] = None
    latest_progress: Optional[int] = None
    latest_stage: Optional[str] = None


class ProjectListResponse(BaseModel):
    projects: List[ProjectListItem]
    total: int
