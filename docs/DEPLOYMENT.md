# Deployment Guide

This guide explains how to deploy **AsurPay — Modern ATM Banking System** to production. AsurPay is a full-stack app with a FastAPI backend and a React + Vite frontend. Two deployment topologies are supported; pick the one that fits your infrastructure.

> AsurPay is an educational simulator and does **not** handle real money. Even so, treat it like a real service when deploying: enable HTTPS, set a strong secret, and lock down database access.

---

## Topologies at a glance

| | (A) Single-process | (B) Split deployment |
|---|---|---|
| Frontend served by | FastAPI (serves `frontend/dist`) | CDN / static host |
| API served by | Same FastAPI process | Separate FastAPI process/host |
| Cross-origin requests | None (same origin) | Yes (CORS required) |
| `VITE_API_URL` | blank (same origin) | the deployed API origin |
| Best for | Simple VPS, single container | Scalable / edge-hosted frontends |

---

## Topology A — Single-process (recommended for a single server)

In this topology you build the SPA, and the FastAPI app serves the built assets from `frontend/dist` while also serving the API under `/api`. A reverse proxy (Nginx) terminates HTTPS in front of uvicorn.

### 1. Build the frontend

```bash
cd frontend
npm install
npm run build        # tsc --noEmit && vite build  ->  creates frontend/dist
```

### 2. Install backend dependencies

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure environment

Create `backend/.env` (see [.env.example](../backend/.env.example) and the [Environment variables](#environment-variables) table). At minimum, set a strong `SECRET_KEY`, `APP_ENV=production`, and `SEED_ON_STARTUP=false`.

```bash
# Generate a strong secret
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 4. Run uvicorn

FastAPI automatically serves the built SPA from `frontend/dist` when it exists.

```bash
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

For better throughput, run multiple workers:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
```

> When running multiple workers, use a shared/persistent database (e.g. MySQL or PostgreSQL via `DATABASE_URL`) rather than the default file-based SQLite, and keep `SEED_ON_STARTUP=false`.

### 5. Put Nginx in front with HTTPS

Bind uvicorn to localhost and let Nginx terminate TLS and proxy to it:

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.example;

    ssl_certificate     /etc/letsencrypt/live/yourdomain.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.example/privkey.pem;

    location / {
        proxy_pass         http://127.0.0.1:8000;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name yourdomain.example;
    return 301 https://$host$request_uri;
}
```

With this topology, frontend and API share the same origin, so no CORS configuration is needed and `VITE_API_URL` should be left blank at build time.

---

## Topology B — Split deployment (static frontend + separate API)

Host the static frontend build on a CDN or static host (Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, etc.) and run the FastAPI API on a separate host. Because the frontend and API are on different origins, you must point the frontend at the API and allow that origin via CORS on the backend.

### 1. Build the frontend pointing at the API

Set `VITE_API_URL` to the deployed API origin **before building** (Vite inlines `VITE_*` variables at build time). Put it in `frontend/.env` or your host's build-env settings:

```bash
# frontend/.env
VITE_API_URL=https://api.yourdomain.example
```

```bash
cd frontend
npm install
npm run build        # outputs frontend/dist
```

Upload the contents of `frontend/dist` to your static host / CDN. Configure the host to serve `index.html` for unknown routes (SPA fallback) so client-side routing works.

### 2. Deploy the API and configure CORS

Run the backend exactly as in Topology A (steps 2–4), but set `CORS_ORIGINS` to the frontend's public origin(s):

```bash
# backend/.env
APP_ENV=production
SEED_ON_STARTUP=false
SECRET_KEY=<your-strong-secret>
CORS_ORIGINS=https://yourdomain.example
```

`CORS_ORIGINS` is a comma-separated list; include every origin the SPA is served from. Still run the API behind HTTPS (e.g. Nginx as shown above, proxying to uvicorn).

---

## Production checklist

- [ ] **Strong `SECRET_KEY`** — generate with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Never reuse the development value; never commit it.
- [ ] **`APP_ENV=production`**.
- [ ] **`SEED_ON_STARTUP=false`** — do not seed demo accounts in production.
- [ ] **Configure `CORS_ORIGINS`** — restrict to your real frontend origin(s) only (required for Topology B; harmless to set explicitly for Topology A).
- [ ] **Use HTTPS** — terminate TLS at the reverse proxy / CDN; redirect HTTP to HTTPS.
- [ ] **Restrict database access** — use a dedicated DB user with least privilege, bind the DB to private networking, and keep credentials in environment variables only.
- [ ] **Set a sensible `ACCESS_TOKEN_EXPIRE_MINUTES`** (default 60) for your security posture.
- [ ] **Persistent database** for multi-worker / multi-instance deployments (MySQL or PostgreSQL).
- [ ] Keep dependencies up to date and review [SECURITY.md](../SECURITY.md).

---

## Switching to MySQL

The default database is SQLite (file `./asurpay.db`). For production you can switch to MySQL (or PostgreSQL) by changing one environment variable.

1. Install the MySQL driver. PyMySQL is an optional dependency commented out in `requirements.txt`; install it explicitly:

   ```bash
   pip install pymysql
   ```

2. Set `DATABASE_URL` to a MySQL connection string:

   ```bash
   DATABASE_URL=mysql+pymysql://user:pass@host:3306/atm_machine
   ```

3. Ensure the target database/schema exists and the DB user has the required privileges. Tables are created by the app's SQLAlchemy models on startup.

> All database access goes through the SQLAlchemy ORM with parameterized queries, so the same code path works across SQLite, MySQL, and PostgreSQL.

---

## Environment variables

Backend variables live in `backend/.env` (see `backend/.env.example`). Frontend variables live in `frontend/.env`.

### Backend

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | _(required in prod)_ | JWT signing key (HS256). Generate with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. |
| `DATABASE_URL` | `sqlite:///./asurpay.db` | SQLAlchemy connection string. For MySQL: `mysql+pymysql://user:pass@host:3306/atm_machine`. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated list of allowed frontend origins. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | JWT access-token lifetime in minutes. |
| `APP_ENV` | `development` | `development` or `production`. |
| `SEED_ON_STARTUP` | `true` | Seed demo accounts on first run. Set `false` in production. |
| `CURRENCY_SYMBOL` | `Rs/₹` | Display currency symbol (INR). |
| `MINIMUM_BALANCE` | `1000` | Minimum balance that withdrawals/transfers cannot breach. |
| `INITIAL_MIN_DEPOSIT` | `1000` | Minimum initial deposit at registration. |

### Frontend

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | _(blank)_ | API base origin. Leave blank in dev (uses the Vite proxy) and for Topology A (same origin). Set to the deployed API origin for Topology B. |
| `VITE_PROXY_TARGET` | — | Dev-only: backend target the Vite dev server proxies `/api` to. |

---

## Optional: Dockerization outline

A multi-stage build keeps the final image small: build the frontend in a Node stage, copy the resulting `dist` into a Python stage, and run uvicorn (Topology A — single process serving both the SPA and the API).

```dockerfile
# ---- Stage 1: build the frontend ----
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build          # outputs /app/frontend/dist

# ---- Stage 2: backend runtime ----
FROM python:3.12-slim AS runtime
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
# Copy the built SPA so FastAPI can serve it
COPY --from=frontend /app/frontend/dist /app/frontend/dist

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:

```bash
docker build -t asurpay .
docker run -d -p 8000:8000 \
  -e SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')" \
  -e APP_ENV=production \
  -e SEED_ON_STARTUP=false \
  -e DATABASE_URL="mysql+pymysql://user:pass@db:3306/atm_machine" \
  asurpay
```

Place this container behind a reverse proxy (Nginx) or your platform's HTTPS-terminating load balancer, and supply secrets via environment variables or a secrets manager rather than baking them into the image.

---

## Related documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — system design
- [DEVELOPMENT.md](DEVELOPMENT.md) — local development workflow
- [API.md](API.md) — API reference
- [SECURITY.md](../SECURITY.md) — security policy

---

Maintained by Aashish Bharti · [GitHub](https://github.com/aashishbharti04) · aashish@marketdoctorsonline.com
