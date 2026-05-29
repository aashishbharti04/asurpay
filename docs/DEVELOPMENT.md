# Development Guide

This guide walks you through setting up **AsurPay — Modern ATM Banking System** for local development, running the full stack, executing the test and lint suites, regenerating screenshots, and resolving common issues.

> AsurPay is an educational ATM banking simulator. It does **not** handle real money.

## Prerequisites

Make sure the following are installed and available on your `PATH`:

- **Python 3.10+** (developed and tested on 3.14)
- **Node.js 18+**
- **npm** (ships with Node.js)
- **git**

## Clone

```bash
git clone https://github.com/aashishbharti04/asurpay.git
cd asurpay
```

## Backend Setup

The backend is a FastAPI application living in `backend/`.

### 1. Create and activate a virtual environment

```bash
cd backend
python -m venv .venv
```

Activate it:

```bash
# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements-dev.txt
```

### 3. (Optional) Configure environment variables

For local development the defaults work out of the box (SQLite at `./asurpay.db`). To customize settings, copy the example file and edit it:

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Set a `SECRET_KEY` (required for production, recommended locally). Generate one with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Useful variables (see `.env.example` for the full list): `SECRET_KEY`, `DATABASE_URL` (default `sqlite:///./asurpay.db`), `CORS_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`), `ACCESS_TOKEN_EXPIRE_MINUTES` (default `60`), `APP_ENV`, `CURRENCY_SYMBOL`, `MINIMUM_BALANCE`, `INITIAL_MIN_DEPOSIT`, `SEED_ON_STARTUP` (default `true`).

### 4. Run the development server

```bash
uvicorn app.main:app --reload
```

The API is now available at **http://127.0.0.1:8000**. Interactive API docs are served by FastAPI at **http://127.0.0.1:8000/docs** (Swagger UI) and **http://127.0.0.1:8000/redoc**.

## Frontend Setup

The frontend is a React 18 + TypeScript app built with Vite, living in `frontend/`.

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs at **http://localhost:5173**.

> **Dev proxy:** In development the Vite dev server proxies all `/api` requests to the backend at `127.0.0.1:8000`. Leave `VITE_API_URL` blank locally so the proxy is used. (Override the proxy target with `VITE_PROXY_TARGET` if needed.)

## Running the Full Stack

Run the backend and frontend in two separate terminals.

**Terminal 1 — backend:**

```bash
cd backend
# activate the venv (see Backend Setup)
uvicorn app.main:app --reload
```

**Terminal 2 — frontend:**

```bash
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser. API calls are proxied to the backend automatically.

## Single-Process Preview

To serve the production-built SPA from the backend in a single process, build the frontend first, then run the backend. FastAPI auto-serves the built SPA from `frontend/dist`.

```bash
cd frontend
npm run build        # creates frontend/dist

cd ../backend
# activate the venv
uvicorn app.main:app --reload
```

Open **http://127.0.0.1:8000** — the full app (frontend + API) is served from one process.

## Demo Accounts

On first run, demo accounts are seeded automatically (local only, controlled by `SEED_ON_STARTUP`):

| Account number | PIN  | Role    |
| -------------- | ---- | ------- |
| `1012`         | 4321 | Primary |
| `2024`         | 1357 | Secondary |

## Running Tests & Linters

### Backend

```bash
cd backend
# activate the venv
pytest
ruff check .
```

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

> `npm run build` runs `tsc --noEmit && vite build`, so it also type-checks the project.

## Regenerating Screenshots

README screenshots are generated with a Playwright script in `tools/screenshots/`. Make sure the app is running (see **Running the Full Stack** or **Single-Process Preview**) before capturing.

```bash
cd tools/screenshots
npm install
npx playwright install chromium
npm run capture
```

## Troubleshooting

**Port already in use**
- Backend default port is `8000`; frontend dev server is `5173`. Stop the process holding the port, or run the backend on another port with `uvicorn app.main:app --reload --port 8001` (update `VITE_PROXY_TARGET` accordingly if you change the backend port).

**CORS errors in the browser**
- Ensure the frontend origin is listed in `CORS_ORIGINS` in the backend `.env` (defaults cover `http://localhost:5173` and `http://127.0.0.1:5173`). Restart the backend after changing it.

**Reset the database**
- The default SQLite database is the file `asurpay.db` in `backend/`. Stop the backend, delete `asurpay.db`, then start the backend again — the schema is recreated and demo accounts are re-seeded on startup.

---

Questions or contributions? See `CONTRIBUTING.md`, or reach out:

- Email: aashish@marketdoctorsonline.com
- GitHub: https://github.com/aashishbharti04
- LinkedIn: https://in.linkedin.com/in/aashana1012
- YouTube: https://www.youtube.com/@CodeWithAsur
- Instagram: https://www.instagram.com/asurwave1012?igsh=ZDBlY2NtczJ5cmMw
