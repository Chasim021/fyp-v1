import uuid
from pydantic import BaseModel, ConfigDict

class ServiceCreate(BaseModel):
    name: str
    icon_url: str = ""

class ServiceUpdate(BaseModel):
    name: str | None = None
    icon_url: str | None = None
    is_active: bool | None = None

class ServiceResponse(BaseModel):
    id: uuid.UUID
    name: str
    icon_url: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
