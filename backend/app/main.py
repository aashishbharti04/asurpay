"""AsurPay API application factory and entrypoint.

Run locally with::

    uvicorn app.main:app --reload

Interactive API docs are served at ``/docs`` (Swagger) and ``/redoc``.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app import __version__
from app.config import settings
from app.database import SessionLocal, init_db
from app.exceptions import DomainError
from app.routers import accounts, auth, transactions

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("asurpay")

# Path to a production build of the SPA (optional, for single-process deploys).
_FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    if settings.seed_on_startup:
        from app.seed import seed_if_empty

        with SessionLocal() as db:
            seed_if_empty(db)
    logger.info("%s API v%s started (%s)", settings.app_name, __version__, settings.app_env)
    yield


app = FastAPI(
    title=f"{settings.app_name} API",
    version=__version__,
    description=(
        "A secure, modern ATM banking API — register, authenticate, deposit, "
        "withdraw, transfer and review transaction history."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(DomainError)
async def _domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
    """Map business-rule violations to clean JSON error responses."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.code, "message": exc.message},
    )


@app.get(f"{settings.api_prefix}/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok", "app": settings.app_name, "version": __version__}


@app.get(f"{settings.api_prefix}/config", tags=["meta"])
def public_config() -> dict[str, object]:
    """Non-secret config the SPA needs (currency, validation rules, limits)."""
    return {
        "app_name": settings.app_name,
        "currency_symbol": settings.currency_symbol,
        "currency_code": settings.currency_code,
        "minimum_balance": settings.minimum_balance,
        "initial_min_deposit": settings.initial_min_deposit,
        "account_number_min_length": settings.account_number_min_length,
        "account_number_max_length": settings.account_number_max_length,
        "pin_min_length": settings.pin_min_length,
        "pin_max_length": settings.pin_max_length,
    }


app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(accounts.router, prefix=settings.api_prefix)
app.include_router(transactions.router, prefix=settings.api_prefix)


# --- Optional: serve the built SPA from the same process ------------------
# Enabled automatically when ``frontend/dist`` exists (i.e. after a prod build).
if _FRONTEND_DIST.is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=_FRONTEND_DIST / "assets"),
        name="assets",
    )

    @app.get("/{full_path:path}", include_in_schema=False)
    async def spa_fallback(full_path: str) -> FileResponse:
        """Serve the SPA, letting the client-side router handle routes."""
        candidate = _FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(_FRONTEND_DIST / "index.html")
