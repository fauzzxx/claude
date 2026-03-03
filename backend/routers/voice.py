from fastapi import APIRouter, File, HTTPException, UploadFile

from backend.core.config import settings

router = APIRouter()

MAX_AUDIO_BYTES = 10 * 1024 * 1024  # 10MB
ALLOWED_AUDIO = {"audio/webm", "audio/wav", "audio/mpeg", "audio/mp4", "audio/ogg"}


@router.post("/transcribe")
async def transcribe_voice(file: UploadFile = File(...)):
    if not settings.STT_SERVICE_URL and not settings.LOCAL_DEV:
        raise HTTPException(status_code=503, detail="STT service not configured")
    if file.content_type and file.content_type not in ALLOWED_AUDIO:
        raise HTTPException(status_code=400, detail="Invalid audio type")
    content = await file.read()
    if len(content) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=400, detail="Audio file too large")
    if settings.LOCAL_DEV and not settings.STT_SERVICE_URL:
        return {"transcript": "[Local mode: no STT configured. Configure STT_SERVICE_URL for real transcription.]"}
    import httpx
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            f"{settings.STT_SERVICE_URL.rstrip('/')}/transcribe",
            files={"file": (file.filename or "audio", content, file.content_type or "audio/webm")},
        )
        resp.raise_for_status()
        data = resp.json()
    return {"transcript": data.get("text", data.get("transcript", ""))}
