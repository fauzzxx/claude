from functools import lru_cache
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    APP_NAME: str = "Autonomous AI Creative Studio"
    DEBUG: bool = False

    # Local-only: no database, no Redis, no Celery (in-memory store, in-process mock generation)
    LOCAL_DEV: bool = True

    # Database (ignored when LOCAL_DEV=True)
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@postgres:5432/creative_studio"
    DATABASE_URL_SYNC: str = "postgresql://postgres:postgres@postgres:5432/creative_studio"

    # Redis (ignored when LOCAL_DEV=True)
    REDIS_URL: str = "redis://redis:6379/0"

    # S3-compatible storage
    S3_ENDPOINT_URL: Optional[str] = None
    S3_ACCESS_KEY: Optional[str] = None
    S3_SECRET_KEY: Optional[str] = None
    S3_BUCKET: str = "creative-studio-assets"
    S3_REGION: str = "us-east-1"
    S3_PRESIGNED_EXPIRY: int = 3600

    # Blender API (existing service; can point to Claude agent instead)
    BLENDER_REST_URL: str = "http://blender-service:8000"
    BLENDER_WS_URL: str = "ws://blender-service:8000/ws"
    # Claude agent (e.g. in-app agent): when set, generation is sent here instead of Blender
    CLAUDE_AGENT_URL: Optional[str] = None

    # LLM / STT (existing service)
    STT_SERVICE_URL: Optional[str] = None

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://frontend:3000"

    # Rate limiting
    RATE_LIMIT_REQUESTS: int = 30
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    # File validation
    MAX_UPLOAD_SIZE_MB: int = 50
    ALLOWED_IMAGE_EXTENSIONS: str = "image/jpeg,image/png,image/webp"

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
