# Folder Structure

This document describes the layout of the **AsurPay — Modern ATM Banking System** repository.
It is a full-stack rewrite of an original Python CLI ATM script into a FastAPI + React web app.

## Repository Tree

```text
asurpay/
├── backend/                         # Python FastAPI backend (API + business logic)
│   ├── app/
│   │   ├── config.py                # App settings (Pydantic + pydantic-settings, reads .env)
│   │   ├── database.py              # SQLAlchemy 2.0 engine, session factory, Base
│   │   ├── security.py              # PBKDF2-HMAC-SHA256 PIN hashing, JWT (PyJWT, HS256)
│   │   ├── exceptions.py            # Domain exceptions + handlers -> {"code","message"}
│   │   ├── models.py                # SQLAlchemy ORM models (accounts, transactions)
│   │   ├── schemas.py               # Pydantic v2 request/response schemas
│   │   ├── deps.py                  # FastAPI dependencies (DB session, current account)
│   │   ├── main.py                  # App factory; mounts routers, CORS, serves built SPA
│   │   ├── seed.py                  # Seeds demo accounts on first run (local only)
│   │   ├── routers/
│   │   │   ├── auth.py              # /api/auth: register, login, me
│   │   │   ├── accounts.py          # /api/account: balance, summary, number change
│   │   │   └── transactions.py      # /api/transactions: deposit, withdraw, transfer, list
│   │   └── services/
│   │       ├── account_service.py   # Account creation, lookup, summary aggregation
│   │       └── transaction_service.py # Deposit/withdraw/atomic transfer + ledger writes
│   ├── tests/
│   │   ├── conftest.py              # pytest fixtures (test client, isolated DB)
│   │   ├── test_auth.py             # Auth flow tests
│   │   └── test_transactions.py     # Transaction + banking-rule tests
│   ├── requirements.txt             # Runtime deps (PyMySQL commented as optional)
│   ├── requirements-dev.txt         # Dev/test deps (pytest, ruff, ...)
│   └── pyproject.toml               # Tooling config (ruff lint/format)
│
├── frontend/                        # React 18 + TypeScript SPA (Vite)
│   ├── src/
│   │   ├── main.tsx                 # React entry; mounts <App/>, providers
│   │   ├── App.tsx                  # Router + lazy-loaded routes (React Router 6)
│   │   ├── index.css                # Tailwind layers + CSS-variable theme tokens
│   │   ├── types/                   # Shared TypeScript types (API models, etc.)
│   │   ├── lib/
│   │   │   ├── api.ts               # Fetch wrapper, JWT header, error mapping
│   │   │   ├── endpoints.ts         # Typed API endpoint paths
│   │   │   ├── format.ts            # Currency/date formatting helpers
│   │   │   └── cn.ts                # className merge utility
│   │   ├── store/
│   │   │   ├── auth.ts              # Zustand auth state (token, account)
│   │   │   └── theme.ts             # Zustand theme state (light/dark .dark class)
│   │   ├── hooks/
│   │   │   ├── useConfig.ts         # Loads /api/config (currency, limits, rules)
│   │   │   └── useBanking.ts        # React Query hooks for banking actions
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable primitives (buttons, inputs, cards)
│   │   │   ├── layout/              # Shell, header, navigation
│   │   │   ├── states/             # Loading / empty / error states
│   │   │   ├── auth/                # Auth-specific UI building blocks
│   │   │   ├── Seo.tsx              # Per-page SEO (react-helmet-async)
│   │   │   ├── ProtectedRoute.tsx   # Guards authenticated routes
│   │   │   ├── StatCard.tsx         # Dashboard stat tile
│   │   │   ├── TransactionList.tsx  # Renders transaction history
│   │   │   ├── PageHeader.tsx       # Consistent page heading
│   │   │   └── QuickAmounts.tsx     # Preset amount buttons
│   │   └── pages/
│   │       ├── Landing.tsx          # Public marketing/landing page
│   │       ├── Login.tsx            # Account login
│   │       ├── Register.tsx         # New account registration
│   │       ├── Dashboard.tsx        # Authenticated overview + summary
│   │       ├── Deposit.tsx          # Deposit funds
│   │       ├── Withdraw.tsx         # Withdraw funds
│   │       ├── Transfer.tsx         # Transfer to another account
│   │       ├── Settings.tsx         # Account settings (e.g. number, theme)
│   │       └── NotFound.tsx         # 404 page
│   ├── public/                      # Static assets served as-is
│   ├── package.json                 # Scripts and dependencies
│   ├── vite.config.ts               # Vite config (dev proxy /api -> backend)
│   ├── tailwind.config.js           # Tailwind theme/config
│   ├── postcss.config.js            # PostCSS pipeline (Tailwind, autoprefixer)
│   ├── tsconfig.json                # TypeScript compiler config
│   ├── index.html                   # SPA HTML entry
│   └── .env.example                 # Frontend env template (VITE_API_URL, VITE_PROXY_TARGET)
│
├── docs/                            # Project documentation
│   ├── ARCHITECTURE.md              # System design and request flow
│   ├── FOLDER_STRUCTURE.md          # This file
│   ├── API.md                       # REST API reference
│   ├── DEPLOYMENT.md                # Production deployment guide
│   ├── DEVELOPMENT.md               # Local development setup
│   ├── USER_MANUAL.md               # End-user guide
│   └── screenshots/                 # Images used by docs/README
│
├── legacy/                          # Original Python CLI ATM source (reference only)
│   ├── MAIN.PY                      # Original command-line ATM script (MySQL)
│   └── table_creation.py            # Original DB table setup script
│
├── tools/
│   └── screenshots/
│       └── capture.mjs              # Playwright script to regenerate README screenshots
│
├── .github/
│   ├── workflows/
│   │   └── ci.yml                   # CI pipeline (lint, test, build)
│   ├── ISSUE_TEMPLATE/              # GitHub issue templates
│   └── PULL_REQUEST_TEMPLATE.md     # PR description template
│
├── README.md                        # Project overview and quick start
├── LICENSE                          # MIT License
├── CONTRIBUTING.md                  # Contribution guidelines
├── CHANGELOG.md                     # Release history (1.0.0 first release)
├── CODE_OF_CONDUCT.md               # Community standards
├── SECURITY.md                      # Security policy and reporting
├── .gitignore                       # Ignored files
└── .env.example                     # Root env template
```

## Backend layout

The backend is a FastAPI application organized into clear layers, all under `backend/app/`:

- **Configuration & infrastructure** — `config.py` centralizes settings via Pydantic
  (`pydantic-settings`), reading the `backend/.env` file. `database.py` owns the SQLAlchemy 2.0
  engine, session factory, and declarative `Base`. The default database is SQLite
  (`./asurpay.db`); set `DATABASE_URL` to target MySQL/PostgreSQL in production.
- **Routers** (`routers/`) — thin HTTP layer. Each module maps to an API area
  (`auth.py`, `accounts.py`, `transactions.py`), parses/validates input with the schemas, and
  delegates work to services. They contain no business logic.
- **Services** (`services/`) — the business-logic layer. `account_service.py` handles account
  creation, lookup, and summary aggregation; `transaction_service.py` enforces banking rules
  (minimum balance, transaction limits) and performs atomic transfers (debit + credit + two
  ledger rows in a single DB transaction with rollback).
- **Models vs. schemas** — `models.py` holds SQLAlchemy ORM tables (persistence);
  `schemas.py` holds Pydantic v2 models (request/response validation and serialization). Keeping
  them separate decouples the database shape from the public API contract.
- **Cross-cutting concerns** — `security.py` provides PBKDF2-HMAC-SHA256 PIN hashing
  (per-account salt, constant-time comparison) and JWT issuance/verification (PyJWT, HS256).
  `deps.py` exposes FastAPI dependencies such as the DB session and the current authenticated
  account. `exceptions.py` defines domain exceptions and handlers that render the uniform
  `{"code","message"}` error shape.
- **Composition & data** — `main.py` is the app factory: it configures CORS, mounts the routers,
  registers exception handlers, and (in single-process mode) serves the built frontend SPA.
  `seed.py` inserts the local demo accounts on first run.
- **Tests** (`tests/`) — pytest suite with shared fixtures in `conftest.py`, plus
  `test_auth.py` and `test_transactions.py`. Lint and format with `ruff` (configured in
  `pyproject.toml`).

## Frontend layout

The frontend is a Vite-built React 18 + TypeScript SPA under `frontend/src/`, following a
feature-aware, layered structure:

- **Entry & shell** — `main.tsx` bootstraps React and mounts global providers; `App.tsx`
  defines the React Router 6 route tree with route-level code splitting via `React.lazy`.
  `index.css` declares Tailwind layers and the CSS-variable theme tokens used by light/dark mode
  (toggled with a `.dark` class on `<html>`).
- **`lib/`** — framework-agnostic utilities: `api.ts` (fetch wrapper that attaches the JWT and
  maps `{code,message}` errors), `endpoints.ts` (typed endpoint paths), `format.ts` (currency and
  date formatting), and `cn.ts` (className merging).
- **`store/`** — Zustand stores for cross-cutting client state: `auth.ts` (JWT + current account)
  and `theme.ts` (light/dark preference).
- **`hooks/`** — reusable data hooks: `useConfig.ts` loads public config from `/api/config`
  (currency symbol, limits, length rules); `useBanking.ts` wraps banking operations using
  TanStack React Query for fetching, caching, and mutations.
- **`components/`** — shared UI. `ui/` holds generic primitives; `layout/` holds the app shell and
  navigation; `states/` holds loading/empty/error views; `auth/` holds auth-specific pieces.
  Top-level components (`Seo`, `ProtectedRoute`, `StatCard`, `TransactionList`, `PageHeader`,
  `QuickAmounts`) are app-wide building blocks reused across pages.
- **`pages/`** — one component per route (`Landing`, `Login`, `Register`, `Dashboard`, `Deposit`,
  `Withdraw`, `Transfer`, `Settings`, `NotFound`). Pages compose hooks, stores, and components;
  they are the units that get lazy-loaded by the router.
- **`types/`** — shared TypeScript types (notably API models) kept in one place so the API
  contract is consistent across `lib`, `hooks`, and `pages`.
- **Build & config** — `vite.config.ts` configures the dev server (proxying `/api` to the backend
  at `127.0.0.1:8000`), `tailwind.config.js`/`postcss.config.js` configure styling, and
  `tsconfig.json` configures TypeScript. The production build (`tsc --noEmit && vite build`)
  emits `frontend/dist`, which the backend can serve directly.
