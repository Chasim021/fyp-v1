from datetime import datetime, timedelta, timezone
from jose import jwt
import bcrypt
from app.core.config import settings

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    pwd_bytes = password.encode('utf-8')
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def verify_password(plain: str, hashed: str) -> bool:
    plain_bytes = plain.encode('utf-8')
    hashed_bytes = hashed.encode('utf-8')
    return bcrypt.checkpw(plain_bytes, hashed_bytes)

def create_token(subject: str, role: str, expires_delta: timedelta) -> str:
    payload = {"sub": subject, "role": role, "exp": datetime.now(timezone.utc) + expires_delta}
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

def create_access_token(user_id: str, role: str) -> str:
    return create_token(user_id, role, timedelta(minutes=settings.access_token_expire_minutes))

def create_refresh_token(user_id: str, role: str) -> str:
    return create_token(user_id, role, timedelta(days=settings.refresh_token_expire_days))
