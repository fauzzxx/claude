import os
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from backend.core.config import settings
from backend.services.s3_service import s3_service

router = APIRouter()

MAX_BYTES = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
ALLOWED_TYPES = set(settings.ALLOWED_IMAGE_EXTENSIONS.split(","))

# Local uploads dir when LOCAL_DEV and no S3
LOCAL_UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"


@router.post("/image")
async def upload_image(request: Request, file: UploadFile = File(...)):
    if not file.content_type or file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Invalid file type. Allowed: JPEG, PNG, WebP")
    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=400, detail=f"File too large. Max {settings.MAX_UPLOAD_SIZE_MB}MB")
    if settings.LOCAL_DEV and not s3_service.client:
        LOCAL_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        name = f"{UUID().hex}_{file.filename or 'image'}"
        path = LOCAL_UPLOAD_DIR / name
        path.write_bytes(content)
        base = str(request.base_url).rstrip("/")
        return {"url": f"{base}/uploads/{name}", "key": name}
    if not s3_service.client:
        raise HTTPException(status_code=503, detail="Storage not configured")
    key = f"uploads/{UUID().hex}/{file.filename or 'image'}"
    s3_service.client.put_object(
        Bucket=settings.S3_BUCKET,
        Key=key,
        Body=content,
        ContentType=file.content_type or "image/jpeg",
    )
    url = s3_service.get_presigned_url(key) or f"s3://{settings.S3_BUCKET}/{key}"
    return {"url": url, "key": key}
