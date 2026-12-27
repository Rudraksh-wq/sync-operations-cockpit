import json
from datetime import datetime, timezone

from .database import BASE_DIR, SessionLocal
from .models import SyncRecord

SEED_FILE = BASE_DIR / "sample_sync_records.json"
DATE_FIELDS = ("created_at", "updated_at", "last_synced_at")


def parse_date(value):
    if not value:
        return None
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo:
        parsed = parsed.astimezone(timezone.utc).replace(tzinfo=None)
    return parsed


def build_record(row):
    status = row["status"].upper()
    is_locked = bool(row.get("is_locked")) or status == "LOCKED"
    record = SyncRecord(
        id=row.get("id"),
        business_name=row["business_name"],
        city=row["city"],
        status="LOCKED" if is_locked else status,
        is_locked=is_locked,
        completeness_score=row.get("completeness_score") or 0,
        error_message=row.get("error_message"),
    )
    for field in DATE_FIELDS:
        setattr(record, field, parse_date(row.get(field)))
    return record


def seed_database():
    with SessionLocal() as db:
        if db.query(SyncRecord).first():
            return
        data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
        rows = data["records"] if isinstance(data, dict) else data
        db.add_all([build_record(row) for row in rows])
        db.commit()
