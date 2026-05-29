"""Account lifecycle: registration, authentication and profile changes."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.exceptions import (
    AccountAlreadyExists,
    AccountNotFound,
    InvalidCredentials,
)
from app.models import Account, Transaction, TransactionType
from app.schemas import RegisterRequest
from app.security import hash_pin, verify_pin


def get_by_number(db: Session, account_number: str) -> Account | None:
    return db.scalar(
        select(Account).where(Account.account_number == account_number)
    )


def get_by_id(db: Session, account_id: int) -> Account | None:
    return db.get(Account, account_id)


def register(db: Session, payload: RegisterRequest) -> Account:
    """Create a new account with an opening deposit.

    Raises :class:`AccountAlreadyExists` if the number is taken.
    """
    if get_by_number(db, payload.account_number) is not None:
        raise AccountAlreadyExists()

    pin_hash, pin_salt = hash_pin(payload.pin)
    account = Account(
        account_number=payload.account_number,
        name=payload.name,
        pin_hash=pin_hash,
        pin_salt=pin_salt,
        balance=payload.initial_deposit,
    )
    db.add(account)
    db.flush()  # assign account.id

    db.add(
        Transaction(
            account_id=account.id,
            type=TransactionType.DEPOSIT,
            amount=payload.initial_deposit,
            balance_after=account.balance,
            description="Opening deposit",
        )
    )
    db.commit()
    db.refresh(account)
    return account


def authenticate(db: Session, account_number: str, pin: str) -> Account:
    """Return the account if credentials are valid, else raise.

    The same generic error is raised whether the account is missing or the PIN
    is wrong, so an attacker cannot enumerate valid account numbers.
    """
    account = get_by_number(db, account_number)
    if account is None or not verify_pin(pin, account.pin_hash, account.pin_salt):
        raise InvalidCredentials()
    return account


def change_account_number(
    db: Session, account: Account, new_number: str
) -> Account:
    """Change an account number, ensuring the new value is unique."""
    if new_number == account.account_number:
        return account
    existing = get_by_number(db, new_number)
    if existing is not None:
        raise AccountAlreadyExists()
    account.account_number = new_number
    db.commit()
    db.refresh(account)
    return account


def require_account(db: Session, account_id: int) -> Account:
    account = get_by_id(db, account_id)
    if account is None:
        raise AccountNotFound()
    return account
