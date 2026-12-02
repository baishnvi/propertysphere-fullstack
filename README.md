# PropertySphere

Property Listings, Rental Lifecycle & Facility Management Platform.

## Quick start (all services already installed)

Run from the project root `C:\Users\giriv\Downloads\project13`:

```powershell
# One command (opens 3 terminal windows + starts PostgreSQL)
powershell -ExecutionPolicy Bypass -File .\start-all.ps1
```

Or start each service manually in separate terminals:

```powershell
# 0) PostgreSQL (WSL Ubuntu, port 5433)
wsl -d Ubuntu -- bash -c "/usr/lib/postgresql/18/bin/pg_ctl -D \$HOME/pgdata -l \$HOME/pgdata/server.log start"

# 1) Backend  -> http://localhost:4000  (Swagger at /docs)
cd backend
npm run dev

# 2) Python service -> http://localhost:8001 (Swagger at /docs)
cd python-service
py -3.12 -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload

# 3) Frontend -> http://localhost:3000
cd frontend
npm run dev
```

Open **http://localhost:3000** and log in:

| Role | Email | Password |
|------|-------|----------|
| Tenant | tenant@propertysphere.com | Password123! |
| Owner | owner@propertysphere.com | Password123! |
| Broker | broker@propertysphere.com | Password123! |
| Admin | admin@propertysphere.com | Password123! |

### Docker alternative

```powershell
docker compose up --build
```

## Tech Stack
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query
- Backend: Node.js, Express.js, Prisma, PostgreSQL
- Python service: FastAPI, Pydantic (analytics + geospatial search)
- Infra: Docker Compose, GitHub Actions

## Prerequisites
- Node.js 20+
- Python 3.12+
- PostgreSQL 16 (or Docker)
- Redis (optional for jobs)

## Setup

### Backend
```bash
cd backend
cp .env.example .env
# edit DATABASE_URL if needed
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
API: http://localhost:4000 (Swagger: /docs)

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:3000

### Python service
```bash
cd python-service
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```
Service: http://localhost:8001 (docs: /docs)

## Tests
```bash
cd backend && npm test
cd python-service && python -m pytest
cd frontend && npm run build
```

## Docker
```bash
docker compose up --build
```

## Demo credentials
- admin@propertysphere.com / Password123!
- owner@propertysphere.com / Password123!
- broker@propertysphere.com / Password123!
- tenant@propertysphere.com / Password123!

## Architecture
See docs/architecture.md

## Known limitations
- File storage and payments are sandboxed/mocked.
- Email notifications are in-app only.