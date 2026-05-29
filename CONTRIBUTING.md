# Contributing to AsurPay

First off, thank you for taking the time to contribute! :tada:

**AsurPay — Modern ATM Banking System** is a secure, modern, open-source (MIT) full-stack ATM
banking simulator. It is a complete rewrite of an original Python command-line ATM script into a
full-stack web app built with **FastAPI** (Python) and **React + TypeScript** (Vite). Contributions
of all kinds are welcome — whether you're fixing a typo, reporting a bug, improving the docs, or
shipping a new feature.

> **Note:** AsurPay is an educational simulator. It does **not** handle real money.

---

## Code of Conduct

This project and everyone participating in it is governed by our
[Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold it. Please be
respectful, inclusive, and constructive in all interactions.

---

## Ways to Contribute

There are many ways to help improve AsurPay:

- **Report bugs** — file a clear, reproducible issue.
- **Request features** — suggest improvements or new functionality.
- **Improve documentation** — fix typos, clarify instructions, or expand the guides under `docs/`.
- **Write code** — fix bugs or implement features via a pull request.
- **Improve tests** — add coverage for the backend (`pytest`) or harden the frontend build.
- **Review pull requests** — feedback from the community is always valuable.

---

## Getting Started

For the complete local setup guide, see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). A quick summary:

### Backend (FastAPI, Python 3.10+)

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000` with interactive Swagger docs at `/docs`.

### Frontend (React + TypeScript + Vite)

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api` to the backend at
`127.0.0.1:8000`.

> **Tip:** Demo accounts are seeded automatically on first run (local only):
> account `1012` / PIN `4321` and account `2024` / PIN `1357`.

---

## Project Structure

Before diving in, familiarize yourself with how the repository is organized. See
[docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for a full breakdown of the backend, frontend,
docs, and legacy directories.

---

## Development Workflow

1. **Fork** the repository to your own GitHub account.
2. **Clone** your fork locally and add the upstream remote.
3. **Create a branch** off the latest default branch using a descriptive name:
   - `feat/...` — for new features (e.g. `feat/transfer-receipt`)
   - `fix/...` — for bug fixes (e.g. `fix/withdraw-min-balance`)
   - `docs/...` — for documentation-only changes
   - `chore/...` / `refactor/...` / `test/...` — for maintenance, refactors, and tests
4. **Make your changes** in small, focused commits.
5. **Run the checks** locally (see below) and ensure everything passes.
6. **Push** your branch to your fork and open a pull request.

---

## Coding Standards

Please make sure all checks pass before submitting your changes.

### Backend

- Lint and format with **ruff** — `ruff check .` must pass.
- All tests must pass — `pytest` must be green.
- Follow existing patterns: SQLAlchemy 2.0 ORM, Pydantic v2 schemas, and service-layer logic in
  `backend/app/services/`.

### Frontend

- Lint with ESLint — `npm run lint` must pass.
- The build must succeed — `npm run build` (`tsc --noEmit && vite build`) must pass with no type
  errors.

### Commit Messages

[Conventional Commits](https://www.conventionalcommits.org/) are encouraged, for example:

```
feat: add transaction export to dashboard
fix: prevent self-transfer in transfer service
docs: clarify backend environment variables
```

---

## Running Tests & Lint

Run these commands before opening a pull request:

**Backend** (from `backend/`):

```bash
pytest
ruff check .
```

**Frontend** (from `frontend/`):

```bash
npm run lint
npm run build
```

---

## Submitting a Pull Request

1. Ensure your branch is up to date with the upstream default branch.
2. Confirm all backend and frontend checks pass locally.
3. Open a pull request and fill out the
   [pull request template](.github/PULL_REQUEST_TEMPLATE.md).
4. **Reference related issues** in the description (e.g. `Closes #123`).
5. Provide a clear summary of *what* changed and *why*. Include screenshots for UI changes.
6. Be responsive to review feedback — maintainers may request changes before merging.

---

## Reporting Bugs & Requesting Features

Please use the provided issue templates so we have the information needed to help:

- **Bugs** — open an issue using the bug report template in
  [.github/ISSUE_TEMPLATE/](.github/ISSUE_TEMPLATE/). Include steps to reproduce, expected vs.
  actual behavior, and your environment (OS, Python/Node versions).
- **Feature requests** — open an issue using the feature request template in
  [.github/ISSUE_TEMPLATE/](.github/ISSUE_TEMPLATE/). Describe the problem you're trying to solve
  and your proposed solution.

For security-related concerns, please review [SECURITY.md](SECURITY.md) and follow the responsible
disclosure process described there rather than opening a public issue.

---

## Thank You

Your contributions make AsurPay better for everyone. Thank you for being part of the community and
helping build a great open-source learning project! :sparkles:
