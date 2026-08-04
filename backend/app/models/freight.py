from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Freight(Base):
    __tablename__ = "freights"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    origin: Mapped[str] = mapped_column(String(100), nullable=False)
    destination: Mapped[str] = mapped_column(String(100), nullable=False)
    cargo_type: Mapped[str] = mapped_column(String(100), nullable=False)
    truck_type: Mapped[str] = mapped_column(String(100), nullable=False)
    weight: Mapped[float] = mapped_column(Float, nullable=False) # Weight in kg
    max_price: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="Active") # Active, In Transit, Delivered, Cancelled
    factory_id: Mapped[str] = mapped_column(String(50), nullable=False)
    factory_name: Mapped[str] = mapped_column(String(150), nullable=False)
    carrier_id: Mapped[str] = mapped_column(String(50), nullable=True)
    driver_name: Mapped[str] = mapped_column(String(100), nullable=True)
    escrow_status: Mapped[str] = mapped_column(String(50), default="Pending") # Pending, Secured, Released
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
