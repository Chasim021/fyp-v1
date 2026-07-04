from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timezone

from app.core.deps import get_session, require_role
from app.db.models.job import Job
from app.db.models.user import User
from app.db.models.service import Service
from app.schemas.user import UserResponse
from app.schemas.service import ServiceCreate, ServiceUpdate, ServiceResponse

router = APIRouter(dependencies=[Depends(require_role("admin"))])

@router.get("/stats/today")
async def today_stats(db: AsyncSession = Depends(get_session)):
    start_of_day = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    jobs_today = await db.scalar(
        select(func.count()).select_from(Job).where(Job.created_at >= start_of_day)
    )
    completed_today = await db.scalar(
        select(func.count()).select_from(Job)
        .where(Job.status == "completed", Job.completed_at >= start_of_day)
    )
    active_providers = await db.scalar(
        select(func.count()).select_from(User).where(User.role == "provider", User.is_available == True)
    )
    return {
        "jobs_today": jobs_today or 0, 
        "completed_today": completed_today or 0,
        "active_providers": active_providers or 0,
        "revenue": 0 # Placeholder for future logic
    }

@router.get("/users", response_model=list[UserResponse])
async def list_users(db: AsyncSession = Depends(get_session)):
    result = await db.scalars(select(User).order_by(User.created_at.desc()))
    return list(result.all())

@router.patch("/users/{user_id}/ban", response_model=UserResponse)
async def toggle_ban_user(user_id: str, is_banned: bool, db: AsyncSession = Depends(get_session)):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")
    user.is_banned = is_banned
    await db.commit()
    return user

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, db: AsyncSession = Depends(get_session)):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")
    await db.delete(user)
    await db.commit()
    return {"status": "deleted"}

@router.post("/services", response_model=ServiceResponse)
async def create_service(data: ServiceCreate, db: AsyncSession = Depends(get_session)):
    service = Service(name=data.name, icon_url=data.icon_url)
    db.add(service)
    await db.commit()
    return service

@router.patch("/services/{service_id}", response_model=ServiceResponse)
async def update_service(service_id: str, data: ServiceUpdate, db: AsyncSession = Depends(get_session)):
    service = await db.get(Service, service_id)
    if not service:
        raise HTTPException(404, "Service not found")
    if data.name is not None:
        service.name = data.name
    if data.icon_url is not None:
        service.icon_url = data.icon_url
    if data.is_active is not None:
        service.is_active = data.is_active
    await db.commit()
    return service
