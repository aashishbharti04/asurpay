# Architecture

This document describes the architecture of **AsurPay — Modern ATM Banking System**, a secure full-stack ATM banking simulator. It is a complete rewrite of an original Python command-line ATM script (MySQL) into a full-stack web application. The original CLI source is preserved under `legacy/` for reference.

> Note: AsurPay is an educational simulator. It does **not** handle real money.

## Overview

AsurPay is split into two deployable parts that communicate over HTTP using JSON:

- **Backend** — a Python [FastAPI](https://fastapi.tiangolo.com/) application using SQLAlchemy 2.0 (ORM), Pydantic v2 for validation, and PyJWT for stateless authentication. PINs are hashed with PBKDF2-HMAC-SHA256 (Python stdlib `hashlib`, 240k iterations, per-account salt). The default database is SQLite (`./asurpay.db`); MySQL/PostgreSQL are supported by setting `DATABASE_URL`.
- **Frontend** — a React 18 + TypeScript single-page application (SPA) built with Vite 5, styled with Tailwind CSS 3, with TanStack React Query 5 for server state, Zustand 4 for auth/theme state, and React Router 6 for code-split routing.

In development, the Vite dev server (`http://localhost:5173`) proxies `/api` requests to the backend (`http://127.0.0.1:8000`). In a single-process preview, the backend serves the built SPA directly so the entire app runs from `http://127.0.0.1:8000`.

## High-level diagram

```
+---------------------------+
|        Browser SPA        |
|  React 18 + TS (Vite)     |
|  React Query / Zustand    |
+-------------+-------------+
              |
              |  HTTP / JSON  (Authorization: Bearer <JWT>)
              v
+---------------------------+
|        FastAPI API        |
|  routers -> services      |
|  Pydantic schemas (I/O)   |
|  deps (auth) / exceptions |
+-------------+-------------+
              |
              |  SQLAlchemy 2.0 ORM (parameterized queries)
              v
+---------------------------+
|         Database          |
|  SQLite (default) /       |
|  MySQL / PostgreSQL       |
|  Account + Transaction    |
+---------------------------+
```

## Backend layering

The backend follows a clear, one-directional layering. Each layer has a single responsibility and depends only on the layer beneath it.

```
HTTP request
   |
   v
routers/        request/response wiring, status codes, dependency injection
   |            (auth.py, accounts.py, transactions.py)
   v
services/       business logic and banking rules, DB transactions
   |            (account_service.py, transaction_service.py)
   v
models.py       SQLAlchemy ORM entities (Account, Transaction)
   |
   v
database.py     engine, session factory, Base metadata
```

Cross-cutting concerns:

- **`schemas.py` — validation boundary.** Pydantic v2 models define every request and response shape. Untrusted input is parsed and validated here before it reaches a service, and service results are serialized through response schemas on the way out. The ORM models never leak directly to clients.
- **`deps.py` — dependencies.** FastAPI dependency callables provide the DB session and the authenticated account (`get_current_account`). Routers declare these as parameters, keeping auth and session management out of the business logic.
- **`exceptions.py` — domain errors.** Services raise typed domain exceptions (e.g. insufficient balance, account not found, self-transfer). A central exception handler maps these to consistent HTTP responses with the JSON error shape `{"code", "message"}`. Generic auth errors are returned to prevent account enumeration.
- **`config.py` — settings.** Pydantic-settings loads configuration from environment variables / `.env` (secret key, database URL, CORS origins, token expiry, banking limits).
- **`main.py`** wires the app together: routers under the `/api` prefix, CORS middleware restricted to configured origins, the exception handler, and (in preview) static serving of the built SPA.

## Authentication flow

Authentication is stateless and based on JWTs (HS256) signed with `SECRET_KEY`.

```
1. Register / Login
   POST /api/auth/register {account_number, name, pin, initial_deposit}
   POST /api/auth/login    {account_number, pin}
        |
        | service verifies PIN via constant-time PBKDF2 comparison
        v
2. Server issues a signed JWT
   -> { access_token, token_type: "bearer", account }
        |
        | client stores the token (Zustand auth store) and sends it on every call
        v
3. Authenticated request
   Authorization: Bearer <JWT>
        |
        v
4. get_current_account dependency (deps.py)
   - decodes & verifies the JWT signature and expiry
   - loads the Account referenced by the token's subject
   - injects the Account into the route handler
        |
        v
5. Handler runs with a trusted, authenticated account
```

- PINs are never stored in plaintext; only the PBKDF2 hash and per-account salt are persisted.
- PIN verification uses constant-time comparison to resist timing attacks.
- Login and register return the same generic error on bad credentials so attackers cannot tell whether an account number exists.
- Tokens expire after `ACCESS_TOKEN_EXPIRE_MINUTES` (default 60).

## Data model

Two tables back the entire system.

### Account

| Field            | Description                                          |
| ---------------- | ---------------------------------------------------- |
| `id`             | Primary key (internal).                              |
| `account_number` | Unique, 4–6 digit account number (client-facing).    |
| `name`           | Account holder name.                                 |
| `pin_hash`       | PBKDF2-HMAC-SHA256 hash of the PIN.                  |
| `pin_salt`       | Per-account random salt used for hashing.           |
| `balance`        | Current balance (positive integer, in INR).         |
| `created_at`     | Creation timestamp.                                  |

### Transaction (ledger)

| Field                  | Description                                                                  |
| ---------------------- | ---------------------------------------------------------------------------- |
| `id`                   | Primary key.                                                                 |
| `account_id`           | Foreign key to the owning `Account`.                                         |
| `type`                 | One of `deposit`, `withdrawal`, `transfer_in`, `transfer_out`.               |
| `amount`               | Transaction amount (positive integer).                                       |
| `balance_after`        | The account balance immediately after this transaction.                     |
| `counterparty_account` | The other account number for transfers (null for deposits/withdrawals).     |
| `description`          | Human-readable description.                                                  |
| `created_at`           | Transaction timestamp.                                                       |

### Relationship

`Account` has a one-to-many relationship to `Transaction` (`account_id` foreign key). Each ledger row records the resulting `balance_after`, so an account's history and its current balance are always reconcilable.

### Why a ledger replaced the legacy running totals

The legacy CLI tracked only mutable running totals (e.g. total deposited / withdrawn) directly on the account record. That design loses history, makes auditing impossible, and is fragile under concurrent updates. AsurPay instead records every money movement as an **immutable ledger row**. Benefits:

- **Auditability** — every change is a permanent, timestamped entry.
- **Derivable aggregates** — totals (`total_deposited`, `total_withdrawn`, `transaction_count`) and recent activity are computed from the ledger (see `GET /api/account/summary`) rather than stored as duplicated, drift-prone counters.
- **Correctness** — `balance_after` snapshots make each row self-describing and verifiable against the account balance.

## Atomic transfer

A transfer must move money out of one account and into another with no possibility of a partial result. AsurPay performs the entire operation inside a **single database transaction**:

```
BEGIN TRANSACTION
  1. Load source and destination accounts
  2. Validate: not a self-transfer; amount within limits;
     source balance - amount >= MINIMUM_BALANCE
  3. Debit source.balance  -= amount
  4. Credit dest.balance   += amount
  5. Insert ledger row  (source: type=transfer_out, counterparty=dest)
  6. Insert ledger row  (dest:   type=transfer_in,  counterparty=source)
COMMIT          -- all six effects persist together
   |
   |  on any validation failure or DB error
   v
ROLLBACK        -- no balance change, no ledger rows
```

Because the two balance updates and the two ledger rows are committed (or rolled back) as one unit, the books can never be left unbalanced. Self-transfers are rejected, and a transfer that would drop the source below `MINIMUM_BALANCE` (1000) is refused before any write.

## Frontend architecture

The frontend is a Vite-built React SPA organized around a clear separation between server state and client state.

- **Vite SPA** — fast dev server with HMR; production build is `tsc --noEmit && vite build` producing static assets in `frontend/dist`.
- **Server state — React Query.** All data fetched from the API (balance, summary, transaction history, public config) is owned by TanStack React Query: caching, background refetch, and invalidation after mutations (deposit/withdraw/transfer) keep the UI consistent with the backend. Banking calls live in `hooks/useBanking.ts`; public config in `hooks/useConfig.ts`.
- **Client state — Zustand.** Two small stores hold purely client-side concerns: `store/auth.ts` (the JWT and the current account) and `store/theme.ts` (light/dark theme). Auth state gates `ProtectedRoute`.
- **Code-split routes — React Router 6.** Pages (Landing, Login, Register, Dashboard, Deposit, Withdraw, Transfer, Settings, NotFound) are loaded with `React.lazy` so each route is a separate chunk, shrinking the initial bundle.
- **Design system — Tailwind CSS variables.** Tailwind 3 drives styling, with light/dark theming implemented via CSS variables and a `.dark` class toggled on `<html>`. Reusable primitives live under `components/ui/`, with layout, state, and auth component groups alongside shared pieces (Seo, StatCard, TransactionList, PageHeader, QuickAmounts).
- **API layer.** `lib/api.ts` wraps fetch, attaching the `Authorization: Bearer <token>` header; `lib/endpoints.ts` centralizes URLs; `lib/format.ts` handles currency/date formatting. In dev, requests go to `/api` and Vite proxies them to the backend; in prod, `VITE_API_URL` points at the deployed API.

## Request lifecycle example: a deposit

This traces a single deposit end to end.

```
1. User enters an amount on the Deposit page and submits.

2. Frontend: a React Query mutation (useBanking) calls
   POST /api/transactions/deposit  with body {amount}
   and header  Authorization: Bearer <JWT>.

3. Backend router (routers/transactions.py):
   - get_current_account (deps.py) decodes the JWT and loads the Account.
   - Pydantic schema validates the body (positive integer, <= 10,000,000).

4. Service (services/transaction_service.py), in one DB transaction:
   - account.balance += amount
   - insert Transaction(type="deposit", amount, balance_after, ...)
   - COMMIT (or raise a domain exception -> ROLLBACK)

5. Router serializes the new Transaction via a response schema:
   { id, type, amount, balance_after, counterparty_account,
     description, created_at }

6. Frontend: on success, React Query invalidates the balance/summary/
   transactions queries; they refetch and the UI updates. A toast confirms.
```

## Key design decisions and trade-offs

- **SQLite as the default database.** Zero-configuration local development and tests — clone, install, run. The trade-off is limited write concurrency, so SQLite is intended for development/demo. Production deployments switch to MySQL or PostgreSQL purely by setting `DATABASE_URL`; nothing else changes because all access goes through the SQLAlchemy ORM.
- **Standard-library PBKDF2 for PIN hashing.** Using Python's stdlib `hashlib.pbkdf2_hmac` (SHA-256, 240k iterations, per-account salt) avoids an external native dependency while still providing a strong, salted, iterated KDF with constant-time verification. The trade-off versus a memory-hard algorithm (e.g. Argon2/bcrypt) is accepted given the educational scope and the benefit of a dependency-free, portable install.
- **ORM everywhere for SQL-injection safety.** All database access uses SQLAlchemy 2.0 with parameterized queries — no string-built SQL. This structurally eliminates SQL injection and keeps the data layer database-agnostic. The trade-off is a thin abstraction over raw SQL, which is well worth it for safety and portability.
- **Stateless JWT auth.** No server-side session store is required, which simplifies scaling and the single-process preview. The trade-off is that tokens cannot be individually revoked before expiry; this is mitigated by short token lifetimes (`ACCESS_TOKEN_EXPIRE_MINUTES`).
- **Immutable ledger over running totals.** As described above, this trades a small amount of storage for auditability, correctness, and derivable aggregates.
- **Strict Pydantic validation boundary.** Validating all input server-side (independent of any frontend checks) centralizes trust at the API edge and keeps services free of defensive parsing.
