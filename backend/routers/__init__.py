from fastapi import APIRouter

from backend.routers import projects, upload, voice, ws

api_router = APIRouter(prefix="/api")
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(upload.router, prefix="/upload", tags=["upload"])
api_router.include_router(voice.router, prefix="/voice", tags=["voice"])

ws_router = APIRouter()
ws_router.include_router(ws.router, prefix="/ws", tags=["websocket"])
