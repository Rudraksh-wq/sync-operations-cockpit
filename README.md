# Sync Operations Cockpit

A FastAPI and SQLite service with a React, Vite and Tailwind dashboard for reviewing sync records.

## Run locally

Use Python 3.10+ and Node.js 20.19+ or 22.12+.

From the project directory, start the backend in PowerShell.

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

On first startup, the API creates records.db and loads the 24 records from sample_sync_records.json. To reset the data, stop the API, delete backend/records.db and start it again.

In a second terminal, from the project directory, start the dashboard.

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The Vite server forwards /api requests to port 8000. The API documentation is at http://127.0.0.1:8000/docs.

On macOS or Linux, use `python3 -m venv venv` and `venv/bin/python` in place of the Windows Python executable.

## Checks

From the backend directory run

```powershell
.\venv\Scripts\python.exe -m pytest
```

From the frontend directory run

```powershell
npm run build
```

## API

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /api/records | Filter by status and search by business name or city. Use page and limit for pagination. |
| GET | /api/summary | Return totals, status counts, average completeness and sync readiness. |
| POST | /api/records/{id}/approve | Change a pending record to synced. Locked records return 409, other non-pending records return 400, and missing records return 404. |

Sync readiness is the percentage of records marked SYNCED. Approval updates the sync timestamp and only changes records that are still pending and unlocked.

## Dashboard

Search and filter the table, select a row to view its details, or approve a pending record. The dashboard refreshes every 15 seconds when auto-refresh is on. If the API becomes unavailable, the dashboard keeps the last loaded data and offers a Retry button.

The screenshots folder contains the dashboard, detail drawer and offline warning.

## Screenshots

### Dashboard

![Sync Operations Cockpit dashboard](screenshots/01-dashboard.png)

### Record details

![Record detail drawer](screenshots/02-detail-modal.png)

### Offline mode

![Dashboard with offline warning and Retry button](screenshots/03-offline-banner.png)
