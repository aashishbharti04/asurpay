"""Seed demo data so the app looks alive on first run (and in screenshots).

Idempotent: only seeds when the database has no accounts. Demo credentials are
printed below and documented in the README — they are for local use only.
"""

from __future__ import annotations

import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Account
from app.schemas import RegisterRequest
from app.services import account_service, transaction_service

logger = logging.getLogger("asurpay.seed")

# Demo accounts (local development only — never reuse these in production).
DEMO_PRIMARY = {"account_number": "1012", "pin": "4321"}


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(Account).limit(1)) is not None:
        return

    # Primary demo account with a realistic transaction history.
    primary = account_service.register(
        db,
        RegisterRequest(
            account_number="1012",
            name="Aashish Bharti",
            pin="4321",
            initial_deposit=5000,
        ),
    )
    secondary = account_service.register(
        db,
        RegisterRequest(
            account_number="2024",
            name="Riya Sharma",
            pin="1357",
            initial_deposit=3000,
        ),
    )

    transaction_service.deposit(db, primary, 7500)
    transaction_service.withdraw(db, primary, 1200)
    transaction_service.transfer(db, primary, secondary.account_number, 2000)
    transaction_service.deposit(db, primary, 3300)
    transaction_service.withdraw(db, primary, 800)

    logger.info(
        "Seeded demo accounts. Sign in with account %s / PIN %s",
        DEMO_PRIMARY["account_number"],
        DEMO_PRIMARY["pin"],
    )


if __name__ == "__main__":  # pragma: no cover
    from app.database import SessionLocal, init_db

    logging.basicConfig(level=logging.INFO)
    init_db()
    with SessionLocal() as session:
        seed_if_empty(session)
