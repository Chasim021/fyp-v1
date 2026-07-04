from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.deps import get_session, require_role, get_current_user
from app.db.models.review import Review
from app.db.models.job import Job
from app.db.models.user import User
from app.schemas.review import ReviewCreate, ReviewResponse

router = APIRouter(dependencies=[Depends(require_role("customer"))])

@router.post("/", response_model=ReviewResponse)
async def create_review(
    data: ReviewCreate, 
    db: AsyncSession = Depends(get_session), 
    user: User = Depends(get_current_user)
):
    # Verify the job exists, belongs to the customer, and is completed
    job = await db.get(Job, data.job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    if job.customer_id != user.id:
        raise HTTPException(403, "You can only review your own jobs")
    if job.status != "completed":
        raise HTTPException(400, "Can only review completed jobs")
    if not job.provider_id:
        raise HTTPException(400, "Job has no provider")

    # Check if review already exists
    existing = await db.scalar(select(Review).where(Review.job_id == data.job_id))
    if existing:
        raise HTTPException(400, "Review already submitted for this job")

    review = Review(
        job_id=data.job_id,
        customer_id=user.id,
        provider_id=job.provider_id,
        rating=data.rating,
        comment=data.comment
    )
    db.add(review)
    await db.commit()
    return review

@router.get("/provider/{provider_id}", response_model=list[ReviewResponse])
async def get_provider_reviews(
    provider_id: str,
    db: AsyncSession = Depends(get_session)
):
    result = await db.scalars(
        select(Review)
        .where(Review.provider_id == provider_id)
        .order_by(Review.created_at.desc())
    )
    return list(result.all())
