from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.deps import get_session, require_role, get_current_user
from app.db.models.job import Job
from app.db.models.user import User
from app.schemas.job import JobCreate, JobResponse

router = APIRouter(dependencies=[Depends(require_role("customer"))])

@router.post("/jobs", response_model=JobResponse)
async def create_job(data: JobCreate, db: AsyncSession = Depends(get_session), user: User = Depends(get_current_user)):
    job = Job(
        customer_id=user.id,
        provider_id=data.provider_id,
        service_id=data.service_id,
        problem_description=data.problem_description,
        address=data.address,
        image_urls=data.image_urls,
        audio_url=data.audio_url,
        appointment_time=data.appointment_time,
        status="accepted" if data.provider_id else "pending"
    )
    db.add(job)
    await db.commit()
    return job

@router.get("/jobs", response_model=list[JobResponse])
async def get_my_jobs(db: AsyncSession = Depends(get_session), user: User = Depends(get_current_user)):
    result = await db.scalars(select(Job).where(Job.customer_id == user.id).order_by(Job.created_at.desc()))
    return list(result.all())
