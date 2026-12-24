# TravelIshq

TravelIshq is a full-stack travel planning application for exploring destinations,
planning trips, and managing bookings. The frontend is a React/Vite single-page
application and the backend is a FastAPI service backed by MySQL.

## Project structure

```text
.
|-- frontend/   React 19 + Vite SPA
`-- backend/    FastAPI + SQLAlchemy + MySQL API
```

## Requirements

- Node.js 20.19 or newer and npm
- Python 3.11 or newer
- A MySQL-compatible database

## Local development

### Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend\.env` with the MySQL credentials and a long random
`SECRET_KEY`. Then start the API:

```powershell
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000` by default. The backend creates tables
at startup, so the configured MySQL user needs permission to create/alter tables.

To load demo data:

```powershell
python -m app.seed
```

### Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` by default. Set `VITE_API_URL` to
the backend URL. Vite environment variables are embedded during the build, so
the frontend must be rebuilt whenever these values change.

## Environment variables

### Frontend

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Yes for a deployed frontend | Complete API origin, for example `https://api.example.com` |
| `VITE_IMAGE_BASE_URL` | No | Base URL for relative image paths, for example `https://cdn.example.com/images` |

Do not add a trailing slash to `VITE_API_URL` or `VITE_IMAGE_BASE_URL`.

### Backend

| Variable | Required | Purpose |
| --- | --- | --- |
| `DB_USER` | Yes | MySQL username |
| `DB_PASSWORD` | Yes | MySQL password |
| `DB_HOST` | Yes | MySQL host |
| `DB_PORT` | No | MySQL port; defaults to `3306` |
| `DB_NAME` | Yes | MySQL database name |
| `DB_ECHO` | No | Enables SQL logging when `true` |
| `SECRET_KEY` | Yes | JWT signing secret |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Access-token lifetime; defaults to `30` |
| `CORS_ORIGINS` | Yes in production | Comma-separated exact frontend origins |
| `ADMIN_EMAIL` | No | Initial/promoted administrator email |
| `ADMIN_PASSWORD` | No | Initial/promoted administrator password |
| `ADMIN_NAME` | No | Initial administrator name |

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` together. The password must be at least
eight characters.

## Image hosting

The frontend resolves image URLs in one of these ways:

1. Absolute `http://` or `https://` URLs are used unchanged.
2. Relative paths are prefixed with `VITE_IMAGE_BASE_URL`.
3. If no image base URL is configured, relative paths stay relative to the
   frontend origin.

For a direct image/CDN URL, set `VITE_IMAGE_BASE_URL` to the image folder,
for example `https://cdn.example.com/images`. Both `warangal-fort.jpg` and
`/images/warangal-fort.jpg` resolve to the configured folder. You can also
store a complete direct image URL in `image_url`; the frontend preserves it.

## Production build

```powershell
cd frontend
npm run build
```

The static output is written to `frontend\dist`. Serve it from a static host
and configure the host to return `index.html` for unknown paths so React Router
routes such as `/places/golconda` work on refresh.

The backend can be started with:

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Use a production ASGI server/process manager and a reverse proxy for HTTPS.

## Deployment issues to resolve

- **Database availability:** the API requires MySQL at startup and cannot run
  with only the frontend. The database user needs create/alter privileges for
  startup table creation.
- **Schema management:** `Base.metadata.create_all` creates tables but is not a
  migration system. Use a migration tool before making schema changes on a
  production database.
- **CORS:** `CORS_ORIGINS` must contain the exact deployed frontend origins,
  including scheme and port. Wildcards are not appropriate for credentialed
  requests.
- **Frontend build-time configuration:** `VITE_API_URL` and
  `VITE_IMAGE_BASE_URL` are embedded at build time. A host's runtime
  environment variables do not change an already-built frontend.
- **SPA routing:** the static host must rewrite unknown routes to `index.html`.
- **HTTPS and mixed content:** deploy the frontend and API over HTTPS. An HTTPS
  frontend cannot safely load an HTTP API or image.
- **Secrets:** never commit `backend\.env` or production secrets. Provide
  them through the hosting platform's secret/environment settings.
- **Admin bootstrap:** set `ADMIN_EMAIL` and `ADMIN_PASSWORD` only when needed;
  remove them after the administrator is created if the platform permits.
- **Database backups:** configure backups and restore tests for the MySQL
  database.
- **Image URLs:** normal Mega.nz public file pages are not direct images.
  Configure a direct image URL/CDN or add a backend Mega proxy.
- **Current local images:** `frontend/public/images` is ignored by Git, so
  those files are not guaranteed to be present in a checkout or deployment.
  Use a configured image URL/CDN rather than relying on that folder.
- **External resources:** Google Fonts and Google Maps may be blocked by
  privacy filters or CSP rules. Configure CSP and consent policies if required.
- **No deployment configuration:** this repository has no Docker, CI/CD,
  process-manager, or hosting-specific configuration. Add those files for the
  chosen host.

## Validation

```powershell
cd frontend
npm run build
npm run lint
```

The backend syntax can be checked with:

```powershell
cd backend
python -m compileall app
```
