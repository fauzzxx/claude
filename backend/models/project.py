import uuid
from datetime import datetime
from typing import Optional, Any

from sqlalchemy import (
    Column,
    String,
    DateTime,
    ForeignKey,
    Text,
    Index,
    Integer,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship

from backend.db.base import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    parent_project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=True, index=True)
    original_prompt = Column(Text, nullable=False)
    mode = Column(String(32), nullable=False)  # text | image | voice
    style = Column(String(128), nullable=True)
    render_preset = Column(String(128), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    assets = relationship("Asset", back_populates="project", cascade="all, delete-orphan")
    job_statuses = relationship("JobStatus", back_populates="project", cascade="all, delete-orphan")
    parent = relationship("Project", remote_side=[id], backref="versions")

    __table_args__ = (
        Index("ix_projects_created_at", "created_at"),
        Index("ix_projects_mode", "mode"),
        Index("ix_projects_style", "style"),
    )


class Asset(Base):
    __tablename__ = "assets"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    type = Column(String(32), nullable=False)  # blend | glb | render | animation
    url = Column(Text, nullable=False)
    metadata = Column(JSONB, nullable=True, default=dict)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    project = relationship("Project", back_populates="assets")

    __table_args__ = (
        Index("ix_assets_project_type", "project_id", "type"),
    )


class JobStatus(Base):
    __tablename__ = "job_status"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    current_stage = Column(String(64), nullable=False, default="pending")
    progress_percent = Column(Integer, nullable=False, default=0)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    project = relationship("Project", back_populates="job_statuses")

    __table_args__ = (
        Index("ix_job_status_project_id", "project_id"),
    )
