from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.deps import get_session
from app.db.models.service import Service
from app.db.models.user import User
from app.schemas.service import ServiceResponse
from app.schemas.user import UserResponse

router = APIRouter()

@router.get("/", response_model=list[ServiceResponse])
async def list_active_services(db: AsyncSession = Depends(get_session)):
    result = await db.scalars(select(Service).where(Service.is_active == True))
    return list(result.all())

@router.get("/{service_id}/providers", response_model=list[UserResponse])
async def get_providers_by_service(service_id: str, db: AsyncSession = Depends(get_session)):
    result = await db.scalars(
        select(User).where(
            User.role == "provider",
            User.service_id == service_id,
            User.is_banned == False,
            User.is_available == True,
        )
    )
    return list(result.all())
