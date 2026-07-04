import uuid
from pydantic import BaseModel, ConfigDict
from app.db.models.user import UserRole

class UserResponse(BaseModel):
    id: uuid.UUID
    name: str
    email: str
    phone: str
    role: UserRole
    address: str
    profile_image_url: str
    expertise: str | None = None
    rating: float
    is_available: bool
    is_banned: bool
    service_id: uuid.UUID | None = None

    model_config = ConfigDict(from_attributes=True)
