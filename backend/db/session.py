from typing import AsyncGenerator, Optional

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

from backend.core.config import settings
from backend.db.base import Base

DATABASE_URL = settings.DATABASE_URL
DATABASE_URL_SYNC = settings.DATABASE_URL_SYNC

engine = None
async_session_maker = None
sync_engine = None
SyncSessionLocal = None

if not settings.LOCAL_DEV:
    engine = create_async_engine(
        DATABASE_URL,
        echo=settings.DEBUG,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20,
    )
    async_session_maker = async_sessionmaker(
        engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autocommit=False,
        autoflush=False,
    )
    _sync_engine = create_engine(
        DATABASE_URL_SYNC.replace("+asyncpg", ""),
        echo=settings.DEBUG,
        pool_pre_ping=True,
    )
    SyncSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_sync_engine)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    if settings.LOCAL_DEV or async_session_maker is None:
        yield None  # type: ignore
        return
    async with async_session_maker() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def get_db_optional() -> AsyncGenerator[Optional[AsyncSession], None]:
    """Yields None when LOCAL_DEV (no DB); otherwise yields session."""
    if settings.LOCAL_DEV or async_session_maker is None:
        yield None
        return
    async with async_session_maker() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    if engine is None:
        return
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
