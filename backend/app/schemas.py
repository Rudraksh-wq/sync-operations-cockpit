from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, ConfigDict, field_serializer


class RecordOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    business_name: str
    city: str
    status: str
    is_locked: bool
    completeness_score: float
    error_message: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    last_synced_at: Optional[datetime] = None

    @field_serializer("created_at", "updated_at", "last_synced_at")
    def as_utc(self, value):
        if value is None:
            return None
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        else:
            value = value.astimezone(timezone.utc)
        return value.isoformat().replace("+00:00", "Z")


class RecordPage(BaseModel):
    items: list[RecordOut]
    total: int
    page: int
    limit: int


class Summary(BaseModel):
    total_records: int
    status_counts: dict[str, int]
    avg_completeness_score: float
    sync_readiness_pct: float
