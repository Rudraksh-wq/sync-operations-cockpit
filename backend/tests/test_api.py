def first_with_status(client, status):
    response = client.get("/api/records", params={"status": status, "limit": 1})
    return response.json()["items"][0]


def test_summary_matches_seeded_records(client):
    summary = client.get("/api/summary").json()
    records = client.get("/api/records", params={"limit": 100}).json()["items"]
    synced = sum(1 for item in records if item["status"] == "SYNCED")
    average = sum(item["completeness_score"] for item in records) / len(records)

    assert summary["total_records"] == len(records) == 24
    assert sum(summary["status_counts"].values()) == 24
    assert summary["avg_completeness_score"] == round(average, 1)
    assert summary["sync_readiness_pct"] == round(synced / 24 * 100, 1)


def test_approving_locked_record_returns_409(client):
    record = first_with_status(client, "LOCKED")
    response = client.post(f"/api/records/{record['id']}/approve")

    assert response.status_code == 409
    assert "locked" in response.json()["detail"].lower()
    assert first_with_status(client, "LOCKED") == record


def test_approving_pending_record_syncs_it(client):
    record = first_with_status(client, "PENDING")
    response = client.post(f"/api/records/{record['id']}/approve")

    assert response.status_code == 200
    assert response.json()["status"] == "SYNCED"
    assert response.json()["last_synced_at"] is not None
    assert client.post(f"/api/records/{record['id']}/approve").status_code == 400


def test_only_pending_records_can_be_approved(client):
    record = first_with_status(client, "ERROR")

    assert client.post(f"/api/records/{record['id']}/approve").status_code == 400
    assert client.post("/api/records/9999/approve").status_code == 404


def test_search_filter_and_pagination(client):
    page = client.get("/api/records", params={"page": 3, "limit": 10}).json()
    assert page["total"] == 24
    assert len(page["items"]) == 4

    found = client.get("/api/records", params={"search": "bengal"}).json()["items"]
    assert found
    assert all(item["city"] == "Bengaluru" for item in found)

    assert client.get("/api/records", params={"search": "%"}).json()["total"] == 0
    assert client.get("/api/records", params={"status": "WRONG"}).status_code == 422


def test_locked_flag_blocks_approval_even_if_pending(client):
    from app.database import SessionLocal
    from app.models import SyncRecord

    record = first_with_status(client, "PENDING")
    with SessionLocal() as db:
        db.get(SyncRecord, record["id"]).is_locked = True
        db.commit()

    assert client.post(f"/api/records/{record['id']}/approve").status_code == 409
