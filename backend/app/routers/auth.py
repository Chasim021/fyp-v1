from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.schemas.auth import SignupIn, LoginIn, TokenPair
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.db.base import get_session
from app.db.models.user import User

router = APIRouter()

@router.post("/signup", response_model=TokenPair)
async def signup(data: SignupIn, db: AsyncSession = Depends(get_session)):
    existing = await db.scalar(select(User).where(User.email == data.email))
    if existing:
        raise HTTPException(400, "Email already registered")
        
    user = User(
        name=data.name, 
        email=data.email, 
        phone=data.phone,
        hashed_password=hash_password(data.password), 
        role=data.role,
        expertise=data.expertise if data.role == "provider" else None,
        service_id=data.service_id if data.role == "provider" else None
    )
    db.add(user)
    await db.commit()
    
    return TokenPair(
        access_token=create_access_token(str(user.id), user.role),
        refresh_token=create_refresh_token(str(user.id), user.role)
    )

@router.post("/login", response_model=TokenPair)
async def login(data: LoginIn, db: AsyncSession = Depends(get_session)):
    user = await db.scalar(select(User).where(User.email == data.email))
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
        
    if user.is_banned:
        raise HTTPException(403, "Account banned")
        
    return TokenPair(
        access_token=create_access_token(str(user.id), user.role),
        refresh_token=create_refresh_token(str(user.id), user.role)
    )
