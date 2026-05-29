"""Money movement: deposit, withdraw, transfer, and history/summaries.

Every balance change is written together with a ``Transaction`` ledger row in a
single database transaction, so the balance and the history can never drift
apart. Transfers debit and credit both accounts atomically — if anything fails
the whole operation is rolled back.
"""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import settings
from app.exceptions import (
    AccountNotFound,
    InsufficientFunds,
    SelfTransferNotAllowed,
)
from app.models import Account, Transaction, TransactionType
from app.schemas import DashboardSummary
from app.services import account_service


def _available_to_withdraw(account: Account) -> int:
    """Balance that may be withdrawn while respecting the minimum balance."""
    return max(account.balance - settings.minimum_balance, 0)


def deposit(db: Session, account: Account, amount: int) -> Transaction:
    account.balance += amount
    txn = Transaction(
        account_id=account.id,
        type=TransactionType.DEPOSIT,
        amount=amount,
        balance_after=account.balance,
        description="Cash deposit",
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


def withdraw(db: Session, account: Account, amount: int) -> Transaction:
    if amount > _available_to_withdraw(account):
        raise InsufficientFunds(
            "Withdrawal would drop the balance below the minimum balance of "
            f"{settings.minimum_balance}."
        )
    account.balance -= amount
    txn = Transaction(
        account_id=account.id,
        type=TransactionType.WITHDRAWAL,
        amount=amount,
        balance_after=account.balance,
        description="Cash withdrawal",
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


def transfer(
    db: Session, account: Account, to_account_number: str, amount: int
) -> Transaction:
    """Atomically move ``amount`` from ``account`` to ``to_account_number``."""
    if to_account_number == account.account_number:
        raise SelfTransferNotAllowed()

    recipient = account_service.get_by_number(db, to_account_number)
    if recipient is None:
        raise AccountNotFound("Recipient account does not exist.")

    if amount > _available_to_withdraw(account):
        raise InsufficientFunds(
            "Transfer would drop the balance below the minimum balance of "
            f"{settings.minimum_balance}."
        )

    try:
        account.balance -= amount
        recipient.balance += amount

        out_txn = Transaction(
            account_id=account.id,
            type=TransactionType.TRANSFER_OUT,
            amount=amount,
            balance_after=account.balance,
            counterparty_account=recipient.account_number,
            description=f"Transfer to {recipient.account_number}",
        )
        in_txn = Transaction(
            account_id=recipient.id,
            type=TransactionType.TRANSFER_IN,
            amount=amount,
            balance_after=recipient.balance,
            counterparty_account=account.account_number,
            description=f"Transfer from {account.account_number}",
        )
        db.add_all([out_txn, in_txn])
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(out_txn)
    return out_txn


def list_transactions(
    db: Session, account: Account, limit: int = 50, offset: int = 0
) -> list[Transaction]:
    return list(
        db.scalars(
            select(Transaction)
            .where(Transaction.account_id == account.id)
            .order_by(Transaction.created_at.desc(), Transaction.id.desc())
            .limit(limit)
            .offset(offset)
        )
    )


def _sum_by_type(db: Session, account_id: int, types: list[TransactionType]) -> int:
    total = db.scalar(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            Transaction.account_id == account_id,
            Transaction.type.in_(types),
        )
    )
    return int(total or 0)


def summary(db: Session, account: Account) -> DashboardSummary:
    total_deposited = _sum_by_type(
        db, account.id, [TransactionType.DEPOSIT, TransactionType.TRANSFER_IN]
    )
    total_withdrawn = _sum_by_type(
        db, account.id, [TransactionType.WITHDRAWAL, TransactionType.TRANSFER_OUT]
    )
    count = db.scalar(
        select(func.count(Transaction.id)).where(
            Transaction.account_id == account.id
        )
    )
    return DashboardSummary(
        account=account,  # type: ignore[arg-type]
        total_deposited=total_deposited,
        total_withdrawn=total_withdrawn,
        transaction_count=int(count or 0),
        recent_transactions=list_transactions(db, account, limit=8),  # type: ignore[arg-type]
    )
