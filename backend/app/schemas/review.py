import uuid
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class ReviewCreate(BaseModel):
    job_id: uuid.UUID
    rating: float
    comment: str | None = None

class ReviewResponse(BaseModel):
    id: uuid.UUID
    job_id: uuid.UUID
    provider_id: uuid.UUID
    customer_id: uuid.UUID
    rating: float
    comment: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
