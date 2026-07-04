import uuid
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from app.db.models.job import JobStatus

class JobCreate(BaseModel):
    service_id: uuid.UUID
    provider_id: uuid.UUID | None = None
    problem_description: str
    address: str
    image_urls: list[str] = []
    audio_url: str | None = None
    appointment_time: datetime | None = None

class JobUpdateStatus(BaseModel):
    status: JobStatus

class JobResponse(BaseModel):
    id: uuid.UUID
    customer_id: uuid.UUID
    provider_id: uuid.UUID | None
    service_id: uuid.UUID
    problem_description: str
    address: str
    status: JobStatus
    image_urls: list[str]
    audio_url: str | None
    appointment_time: datetime | None
    created_at: datetime
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)
