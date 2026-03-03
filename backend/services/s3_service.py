from typing import Optional
from uuid import UUID

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

from backend.core.config import settings


class S3Service:
    def __init__(self) -> None:
        self._client = None

    @property
    def client(self):
        if self._client is None and settings.S3_ACCESS_KEY and settings.S3_SECRET_KEY:
            self._client = boto3.client(
                "s3",
                endpoint_url=settings.S3_ENDPOINT_URL,
                aws_access_key_id=settings.S3_ACCESS_KEY,
                aws_secret_access_key=settings.S3_SECRET_KEY,
                region_name=settings.S3_REGION,
                config=Config(signature_version="s3v4"),
            )
        return self._client

    def get_presigned_url(
        self,
        key: str,
        expires_in: Optional[int] = None,
        response_content_disposition: Optional[str] = None,
    ) -> Optional[str]:
        if not self.client:
            return None
        params = {"Bucket": settings.S3_BUCKET, "Key": key}
        if response_content_disposition:
            params["ResponseContentDisposition"] = response_content_disposition
        try:
            return self.client.generate_presigned_url(
                "get_object",
                Params=params,
                ExpiresIn=expires_in or settings.S3_PRESIGNED_EXPIRY,
            )
        except ClientError:
            return None

    def get_presigned_upload_url(self, key: str, content_type: str, expires_in: Optional[int] = None) -> Optional[str]:
        if not self.client:
            return None
        try:
            return self.client.generate_presigned_url(
                "put_object",
                Params={
                    "Bucket": settings.S3_BUCKET,
                    "Key": key,
                    "ContentType": content_type,
                },
                ExpiresIn=expires_in or settings.S3_PRESIGNED_EXPIRY,
            )
        except ClientError:
            return None

    def store_asset_url(self, project_id: UUID, asset_type: str, key: str) -> str:
        url = self.get_presigned_url(key) or f"s3://{settings.S3_BUCKET}/{key}"
        return url


s3_service = S3Service()
