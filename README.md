<div align="center">

# 💳 AsurPay — Modern ATM Banking System

**A secure, full-stack ATM banking simulator that feels like a real fintech product — and is fully open source.**

[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1.svg)](LICENSE)
[![CI](https://github.com/aashishbharti04/asurpay/actions/workflows/ci.yml/badge.svg)](https://github.com/aashishbharti04/asurpay/actions/workflows/ci.yml)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-22c55e.svg)](CONTRIBUTING.md)

<img src="docs/screenshots/dashboard-dark.png" alt="AsurPay dashboard" width="820" />

</div>

> **Try it instantly** with the seeded demo account — **Account `1012` / PIN `4321`**.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Quick Start (Localhost Preview)](#-quick-start-localhost-preview)
- [Installation Guide](#-installation-guide)
- [Usage Guide](#-usage-guide)
- [Configuration Guide](#-configuration-guide)
- [Deployment Guide](#-deployment-guide)
- [Project Structure](#-project-structure)
- [Documentation](#-documentation)
- [Contributing](#-contributing)
- [FAQ](#-faq)
- [License](#-license)
- [Contact & Connect](#-contact--connect)

---

## 🧭 Overview

AsurPay began life as a single-file Python command-line ATM script backed by MySQL (a school project). It has been
completely re-engineered into a **production-quality, full-stack web application** while preserving every original
feature — create account, log in, deposit, withdraw, transfer, check balance and change account number.

The original CLI is preserved untouched in [`legacy/`](legacy/) for reference. The new app pairs a **FastAPI** backend
with a **React + TypeScript** single-page app, adds bank-grade security, a real transaction ledger, a polished
responsive UI with light/dark mode, automated tests, CI, and complete documentation.

> ⚠️ **AsurPay is an educational simulator.** It does not move real money and must never be used with production banking data.

## ✨ Features

**Banking**
- 🔐 Account registration & login with **JWT** authentication
- 💰 Deposit, 🏧 withdraw, and 🔁 **atomic** account-to-account transfers (all-or-nothing, with rollback)
- 📊 Live dashboard: balance, totals, and a full transaction history (a real ledger, not lossy running totals)
- 🆔 Change account number, minimum-balance enforcement, and per-transaction validation

**Security**
- PINs hashed with **PBKDF2-HMAC-SHA256** (per-account salt, constant-time comparison) — never stored in plaintext
- 100% parameterized queries via SQLAlchemy ORM — **no SQL injection**
- Server-side validation of every input (Pydantic), generic auth errors (no account enumeration), CORS allow-list,
  and all secrets via environment variables

**Experience**
- 🌗 First-class **light & dark mode** (no flash of incorrect theme)
- 📱 Fully **responsive** — mobile, tablet and desktop
- ⏳ Loading states, **skeleton loaders**, empty states and error states everywhere
- 🎞️ Smooth animations, toasts, and an accessible, keyboard-friendly, screen-reader-ready UI
- ⚡ Route-level **code splitting**, cached vendor chunks, and SEO meta tags

## 📸 Screenshots

|  |  |
|:--:|:--:|
| **Landing (dark)** | **Dashboard (dark)** |
| <img src="docs/screenshots/landing-dark.png" width="400"/> | <img src="docs/screenshots/dashboard-dark.png" width="400"/> |
| **Dashboard (light)** | **Transfer (light)** |
| <img src="docs/screenshots/dashboard-light.png" width="400"/> | <img src="docs/screenshots/transfer-light.png" width="400"/> |
| **Sign in (light)** | **Mobile dashboard** |
| <img src="docs/screenshots/login-light.png" width="400"/> | <img src="docs/screenshots/dashboard-mobile.png" width="200"/> |

> Screenshots are generated from a live instance with [`tools/screenshots/capture.mjs`](tools/screenshots/capture.mjs).

## 🛠 Tech Stack

| Layer | Technologies |
|------|--------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand, Framer Motion |
| **Backend** | Python, FastAPI, SQLAlchemy 2, Pydantic v2, PyJWT, Uvicorn |
| **Database** | SQLite (default, zero-config) · MySQL/PostgreSQL ready via `DATABASE_URL` |
| **Tooling** | pytest, Ruff, ESLint, GitHub Actions CI, Playwright (screenshots) |

## 🚀 Quick Start (Localhost Preview)

You need **Python 3.10+** and **Node.js 18+**.

```bash
# 1) clone
git clone https://github.com/aashishbharti04/asurpay.git
cd asurpay

# 2) backend  →  http://127.0.0.1:8000  (API docs at /docs)
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate     macOS/Linux:  source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload

# 3) frontend (in a second terminal)  →  http://localhost:5173
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** and sign in with the demo account **`1012` / `4321`**.

<details>
<summary><b>One-process preview (no second terminal)</b></summary>

Build the SPA, then run only the backend — FastAPI automatically serves the built app:

```bash
cd frontend && npm install && npm run build      # creates frontend/dist
cd ../backend && uvicorn app.main:app             # serves API + SPA on http://127.0.0.1:8000
```
</details>

## 📦 Installation Guide

See the full step-by-step setup (prerequisites, virtual environments, environment files, troubleshooting) in
**[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)**. The short version is the [Quick Start](#-quick-start-localhost-preview) above.

**Verify your setup:**

```bash
# backend
cd backend && pytest && ruff check .
# frontend
cd frontend && npm run lint && npm run build
```

## 📖 Usage Guide

1. **Create an account** (or use the demo) — choose a 4–6 digit account number and PIN, with an opening deposit of at least ₹1,000.
2. **Dashboard** — view your balance (toggle visibility), totals, and recent activity.
3. **Deposit / Withdraw** — add or remove funds; withdrawals keep a ₹1,000 minimum balance.
4. **Transfer** — send money to another account by its number; transfers are atomic and self-transfers are blocked.
5. **Settings** — change your account number and manage your session.
6. **Theme** — switch light/dark anytime from the top bar.

A friendly, non-technical walkthrough lives in **[docs/USER_MANUAL.md](docs/USER_MANUAL.md)**.

## ⚙️ Configuration Guide

Configuration is environment-based. Copy the example files and edit as needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env   # optional
```

**Key backend variables** (see [`backend/.env.example`](backend/.env.example) for the full list):

| Variable | Default | Description |
|----------|---------|-------------|
| `SECRET_KEY` | _dev placeholder_ | JWT signing key — **set a strong value in production** |
| `DATABASE_URL` | `sqlite:///./asurpay.db` | Any SQLAlchemy URL (e.g. `mysql+pymysql://…`) |
| `CORS_ORIGINS` | `http://localhost:5173,…` | Comma-separated allowed SPA origins |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | JWT lifetime |
| `MINIMUM_BALANCE` | `1000` | Balance that cannot be withdrawn below |
| `SEED_ON_STARTUP` | `true` | Seed demo accounts on first run (set `false` in prod) |

Generate a production secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## 🌐 Deployment Guide

AsurPay supports both **single-process** (FastAPI serves the built SPA behind Nginx) and **split** (static frontend +
separate API) deployments, and switches to MySQL/PostgreSQL with one environment variable. Full instructions,
production checklist, and a Docker outline are in **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

## 🗂 Project Structure

```
asurpay/
├── backend/        # FastAPI app (routers → services → models), tests, config
├── frontend/       # React + Vite + Tailwind SPA
├── docs/           # Architecture, API, deployment, dev & user docs + screenshots
├── legacy/         # The original Python CLI ATM (preserved for reference)
├── tools/          # Playwright screenshot generator
└── .github/        # CI workflows, issue & PR templates
```

A fully annotated tree is in **[docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md)**.

## 📚 Documentation

| Document | What's inside |
|----------|---------------|
| [Architecture](docs/ARCHITECTURE.md) | System design, layers, auth flow, data model |
| [API Reference](docs/API.md) | Every endpoint with request/response examples |
| [Folder Structure](docs/FOLDER_STRUCTURE.md) | Annotated directory map |
| [Development](docs/DEVELOPMENT.md) | Local setup & workflow |
| [Deployment](docs/DEPLOYMENT.md) | Production deployment & MySQL |
| [User Manual](docs/USER_MANUAL.md) | End-user guide |

Interactive API docs are available at **`/docs`** (Swagger) and **`/redoc`** when the backend is running.

## 🤝 Contributing

Contributions are welcome! Please read **[CONTRIBUTING.md](CONTRIBUTING.md)** and our
**[Code of Conduct](CODE_OF_CONDUCT.md)**. Use the [issue templates](.github/ISSUE_TEMPLATE) to report bugs or request
features, and the [pull request template](.github/PULL_REQUEST_TEMPLATE.md) when opening a PR.

## ❓ FAQ

<details>
<summary><b>Do I need MySQL to run this?</b></summary>

No. AsurPay defaults to a zero-config local SQLite database. MySQL/PostgreSQL is fully supported in production — just
set `DATABASE_URL` (and install `PyMySQL` for MySQL).
</details>

<details>
<summary><b>Is this real banking software?</b></summary>

No — it's an educational simulator. It demonstrates real engineering practices (security, testing, architecture) but
does not handle real money.
</details>

<details>
<summary><b>What are the demo credentials?</b></summary>

Account **`1012`** / PIN **`4321`** (and a second account **`2024`** / PIN **`1357`** for testing transfers). They are
seeded automatically on first run.
</details>

<details>
<summary><b>How do I reset the database?</b></summary>

Stop the backend and delete `backend/asurpay.db`. It will be recreated and re-seeded on the next start.
</details>

<details>
<summary><b>How were the screenshots generated?</b></summary>

With Playwright via [`tools/screenshots/capture.mjs`](tools/screenshots/capture.mjs) against a running instance.
</details>

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

---

<div align="center">

### 📬 Contact & Connect

**Email:** [aashish@marketdoctorsonline.com](mailto:aashish@marketdoctorsonline.com)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white)](https://in.linkedin.com/in/aashana1012)
[![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/aashishbharti04)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@CodeWithAsur)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/asurwave1012?igsh=ZDBlY2NtczJ5cmMw)

© 2026 AsurPay. All rights reserved.

*This project is open source and available for educational, learning, and community contributions.*

</div>
