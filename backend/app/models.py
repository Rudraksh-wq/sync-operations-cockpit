from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String

from .database import Base


class SyncRecord(Base):
    __tablename__ = "sync_records"

    id = Column(Integer, primary_key=True)
    business_name = Column(String, nullable=False)
    city = Column(String, nullable=False)
    status = Column(String, nullable=False, index=True)
    is_locked = Column(Boolean, nullable=False, default=False)
    completeness_score = Column(Float, nullable=False, default=0)
    error_message = Column(String)
    created_at = Column(DateTime)
    updated_at = Column(DateTime)
    last_synced_at = Column(DateTime)
