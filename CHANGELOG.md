# Changelog

All notable changes to **AsurPay — Modern ATM Banking System** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-05-29

First public release. AsurPay is a complete, full-stack rewrite of the original Python
command-line ATM script (MySQL) into a secure, modern web application.

### Added

- **Full-stack rewrite** of the original Python CLI ATM into a FastAPI (Python 3.10+,
  SQLAlchemy 2.0, Pydantic v2) backend and a React 18 + TypeScript + Vite frontend.
  The original CLI source is preserved under `legacy/` for reference.
- **Authentication**: JWT bearer auth (HS256) with PINs hashed using PBKDF2-HMAC-SHA256
  (240k iterations, per-account salt) and constant-time comparison. Generic auth errors
  prevent account enumeration.
- **Banking features**: deposit, withdraw, atomic transfer (debit + credit + two ledger
  rows in a single DB transaction with rollback), balance lookup, paginated transaction
  history, and change-account-number.
- **Banking rules**: Indian Rupee (₹ / INR) currency, minimum balance of 1000, initial
  minimum deposit of 1000, 4–6 digit account numbers and PINs, max single transaction of
  10,000,000, self-transfer rejection, and positive-integer amounts.
- **Responsive React UI** with light and dark mode (CSS variables + a `.dark` class on
  `<html>`), route-level code splitting, loading/skeleton/empty/error states, and
  framer-motion animations. Pages: Landing, Login, Register, Dashboard, Deposit, Withdraw,
  Transfer, Settings, and NotFound.
- **Database**: SQLite by default (`./asurpay.db`), with production-ready support for MySQL
  and PostgreSQL via `DATABASE_URL`.
- **OpenAPI docs**: interactive Swagger UI at `/docs` and ReDoc at `/redoc`.
- **Quality**: pytest test suite, ruff linting, ESLint, and a GitHub Actions CI workflow.
- **Documentation**: architecture, folder structure, API reference, deployment,
  development, and user manual guides, plus README screenshots.
- **Demo accounts** seeded automatically on first run (local only): account `1012` /
  PIN `4321` and account `2024` / PIN `1357`.

### Security

- Replaced the legacy version's SQL string-formatting (which was vulnerable to SQL
  injection) with the SQLAlchemy ORM and parameterized queries throughout.
- Replaced the legacy version's plaintext PIN storage with PBKDF2-HMAC-SHA256 hashing
  (per-account salt) and constant-time PIN comparison; PINs are never stored or logged in
  plaintext.
- All input is validated server-side with Pydantic, CORS is restricted to configured
  origins, and all secrets are supplied via environment variables.

[Unreleased]: https://github.com/aashishbharti04/asurpay/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/aashishbharti04/asurpay/releases/tag/v1.0.0
