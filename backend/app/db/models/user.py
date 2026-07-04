import uuid
import enum
from sqlalchemy import String, Boolean, Numeric, Enum, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

class UserRole(str, enum.Enum):
    admin = "admin"
    customer = "customer"
    provider = "provider"

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(190), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    phone: Mapped[str] = mapped_column(String(30), default="")
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.customer)
    address: Mapped[str] = mapped_column(String, default="")
    profile_image_url: Mapped[str] = mapped_column(String(255), default="")
    expertise: Mapped[str | None] = mapped_column(String(80), nullable=True)
    rating: Mapped[float] = mapped_column(Numeric(2, 1), default=0)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)
    is_banned: Mapped[bool] = mapped_column(Boolean, default=False)
    service_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("services.id"), nullable=True)
    created_at: Mapped[object] = mapped_column(DateTime(timezone=True), server_default=func.now())

    service = relationship("Service", lazy="selectin")
