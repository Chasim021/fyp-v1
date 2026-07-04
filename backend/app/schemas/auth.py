from pydantic import BaseModel, EmailStr
from app.db.models.user import UserRole

class SignupIn(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: str = ""
    role: UserRole
    expertise: str | None = None
    service_id: str | None = None

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
