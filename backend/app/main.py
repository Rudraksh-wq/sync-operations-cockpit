from contextlib import asynccontextmanager
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, or_, update
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import SyncRecord
from .schemas import RecordOut, RecordPage, Summary
from .seed import seed_database


class Status(str, Enum):
    SYNCED = "SYNCED"
    PENDING = "PENDING"
    LOCKED = "LOCKED"
    ERROR = "ERROR"


@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine)
    seed_database()
    yield


app = FastAPI(title="Sync Operations Cockpit API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/records", response_model=RecordPage)
def list_records(
    status: Optional[Status] = None,
    search: str = "",
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(SyncRecord)
    if status:
        query = query.filter(SyncRecord.status == status.value)
    term = search.strip()
    if term:
        query = query.filter(
            or_(
                SyncRecord.business_name.icontains(term, autoescape=True),
                SyncRecord.city.icontains(term, autoescape=True),
            )
        )
    total = query.count()
    items = query.order_by(SyncRecord.id).offset((page - 1) * limit).limit(limit).all()
    return {"items": items, "total": total, "page": page, "limit": limit}


@app.get("/api/summary", response_model=Summary)
def get_summary(db: Session = Depends(get_db)):
    counts = {item.value: 0 for item in Status}
    rows = db.query(SyncRecord.status, func.count()).group_by(SyncRecord.status).all()
    for name, count in rows:
        counts[name] = count
    total = sum(counts.values())
    average = db.query(func.avg(SyncRecord.completeness_score)).scalar() or 0
    readiness = counts["SYNCED"] / total * 100 if total else 0
    return {
        "total_records": total,
        "status_counts": counts,
        "avg_completeness_score": round(average, 1),
        "sync_readiness_pct": round(readiness, 1),
    }


@app.post("/api/records/{record_id}/approve", response_model=RecordOut)
def approve_record(record_id: int, db: Session = Depends(get_db)):
    record = db.get(SyncRecord, record_id)
    if not record:
        raise HTTPException(404, "Record not found")
    if record.is_locked or record.status == Status.LOCKED.value:
        raise HTTPException(409, "Record is locked and cannot be modified")

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    result = db.execute(
        update(SyncRecord)
        .where(
            SyncRecord.id == record_id,
            SyncRecord.status == Status.PENDING.value,
            SyncRecord.is_locked.is_(False),
        )
        .values(status=Status.SYNCED.value, last_synced_at=now, updated_at=now)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(400, "Only PENDING records can be approved")
    db.commit()
    db.refresh(record)
    return record
