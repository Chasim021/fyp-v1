from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone

from app.core.deps import get_session, require_role, get_current_user
from app.db.models.job import Job
from app.db.models.user import User
from app.schemas.job import JobResponse, JobUpdateStatus

router = APIRouter(dependencies=[Depends(require_role("provider"))])

@router.get("/jobs", response_model=list[JobResponse])
async def get_provider_jobs(
    status: str | None = None,
    db: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user)
):
    query = select(Job).where(Job.provider_id == user.id)
    if status:
        query = query.where(Job.status == status)
    
    query = query.order_by(Job.created_at.desc())
    result = await db.scalars(query)
    return list(result.all())

@router.get("/jobs/available", response_model=list[JobResponse])
async def get_available_jobs(
    db: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user)
):
    # Depending on logic, fetch pending jobs. Maybe filter by service if needed.
    # We will just fetch all pending jobs for now.
    query = select(Job).where(Job.status == "pending").order_by(Job.created_at.desc())
    result = await db.scalars(query)
    return list(result.all())

@router.patch("/jobs/{job_id}/status", response_model=JobResponse)
async def update_job_status(
    job_id: str, 
    data: JobUpdateStatus, 
    db: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user)
):
    job = await db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")

    # If accepting a job, assign provider_id
    if data.status == "accepted" and job.status == "pending":
        job.provider_id = user.id
    elif job.provider_id != user.id:
        raise HTTPException(403, "Not authorized to update this job")

    job.status = data.status
    if data.status == "completed":
        job.completed_at = datetime.now(timezone.utc)
        
    await db.commit()
    return job
