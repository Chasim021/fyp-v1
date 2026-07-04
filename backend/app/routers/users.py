from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.deps import get_session, get_current_user
from app.db.models.user import User
from app.schemas.user import UserResponse

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def get_me(user: User = Depends(get_current_user)):
    return user

@router.patch("/me/availability", response_model=UserResponse)
async def toggle_availability(
    is_available: bool,
    db: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user)
):
    if user.role != "provider":
        raise HTTPException(403, "Only providers can set availability")
    
    user.is_available = is_available
    await db.commit()
    return user
