# API and Setup Guide

## Local Setup

Requires Python 3.13+ with [`uv`](https://docs.astral.sh/uv/), Node.js 22+, and Docker for PostGIS. No paid external API keys are needed.

### 1. Configure the Environment

```bash
git clone https://github.com/sleeperunit/wayfare.git
cd wayfare
cp .env.example .env

cd backend
uv sync
uv run python -m wayfare.cli generate-vapid
```

Copy the printed `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` into `.env`. These are the keys used to sign Web Push messages.

### 2. Run the Backend

```bash
# PostgreSQL 17 + PostGIS 3.5
docker compose up -d postgis

cd backend
uv run alembic upgrade head
uv run granian --interface asgi --host 127.0.0.1 --port 8000 --factory wayfare.main:create_app
```

City Packs in `packs/*.json` are seeded automatically on startup. Check readiness at `http://127.0.0.1:8000/health/ready`.

### 3. Run the Frontend PWA

```bash
cd frontend
npm ci
npm run dev
```

The app runs at `http://127.0.0.1:5173`. Vite proxies `/api` and `/health` to the backend.

### Full-Stack Container Run

```bash
docker compose up -d --build
```

This builds PostGIS, the Granian API, and the Nginx-hosted production PWA at `http://127.0.0.1:8080`.

## Key Configuration

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | required | PostgreSQL URI; `sslmode=` is auto-normalised |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | required | RFC 8292 keys for Web Push |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated browser origins |
| `ENVIRONMENT` | `development` | `production` disables interactive API docs |
| `RATE_LIMIT_REQUESTS_PER_MINUTE` | `60` | Per-device and IP token-bucket limit |
| `SURVEY_SCHEDULER_ENABLED` | `true` | Background staleness micro-survey worker |
| `ROAD_ROUTING_ENABLED` | `true` | Server-side OSRM street snapping |
| `OSRM_BASE_URL` | public OSRM | Point at a self-hosted OSRM for high volume |
| `VITE_API_BASE_URL` | empty | Build-time API origin when PWA and API are on separate domains |

> `VITE_API_BASE_URL` is baked into the frontend bundle at build time, so changing it requires a rebuild, not a restart.

## REST API Reference

All routes are under `/api/v1`. Routes marked **signed** require the ECDSA request headers described in the Security and Privacy page.

| Group | Method and Path | Description |
| :--- | :--- | :--- |
| Health | `GET /health/live`, `GET /health/ready` | Liveness and database readiness |
| Devices | `GET /devices/vapid-public-key` | Public key for Web Push subscription |
| Devices | `POST /devices/register` | Register an anonymous device public key |
| Devices | `PATCH /devices/presence` | Update coarse presence and preferences (**signed**) |
| Packs | `GET /packs` | List available City Packs and versions |
| Packs | `GET /packs/{pack_id}/bundle` | Compiled offline bundle for a pack |
| Packs | `GET /packs/{pack_id}/export.geojson` | ODbL GeoJSON export |
| Packs | `GET /packs/{pack_id}/export.gtfs.zip` | GTFS-Frequency archive |
| Trips | `POST /trips` | Submit a fare and optional trace (**signed**, idempotent) |
| Routes | `GET /routes/search` | Itinerary search between two stops |
| Routes | `POST /routes/trace-preview` | Preview a privacy-trimmed, snapped trace (**signed**) |
| Routes | `POST /routes/trace-edit` | Submit a community route edit (**signed**) |
| Routes | `GET /routes/updates` | Recent route changes for subscribed zones |
| Questions | `GET /questions`, `POST /questions` | Browse or ask a live fare question (**signed**) |
| Questions | `POST /questions/{id}/reply` | Answer a question (**signed**) |
| Surveys | `GET /surveys/pending`, `POST /surveys/{id}/respond` | Receive and answer targeted micro-surveys (**signed**) |

## Verification

```bash
# Backend: formatting, lint, strict types, unit + PostGIS integration tests
cd backend
uv run ruff format --check src tests alembic
uv run ruff check src tests alembic
uv run mypy --strict src tests
uv run pytest -v

# Frontend: types, unit tests, production build, end-to-end
cd ../frontend
npm run typecheck
npm run test -- --run
npm run build
npx playwright test
```

## Adding a City Pack

1. Copy an existing pack in `packs/` (for example `packs/ng-rivers-ph.json`) as a template.
2. Define canonical stops (`landmarks`) and road-aligned `seed_corridors`.
3. Validate against `packs/schema/city_pack.schema.json`.

## Licensing

Source code is MIT licensed. Transit datasets, City Packs, GeoJSON, and GTFS exports are released under the Open Data Commons Open Database License (ODbL-1.0).
