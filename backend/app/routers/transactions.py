"""Transaction routes: deposit, withdraw, transfer and history."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Query

from app.deps import CurrentAccount, DbSession
from app.schemas import (
    AmountRequest,
    TransactionPublic,
    TransferRequest,
)
from app.services import transaction_service

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("/deposit", response_model=TransactionPublic, summary="Deposit money")
def deposit(
    payload: AmountRequest, account: CurrentAccount, db: DbSession
) -> TransactionPublic:
    txn = transaction_service.deposit(db, account, payload.amount)
    return TransactionPublic.model_validate(txn)


@router.post("/withdraw", response_model=TransactionPublic, summary="Withdraw money")
def withdraw(
    payload: AmountRequest, account: CurrentAccount, db: DbSession
) -> TransactionPublic:
    txn = transaction_service.withdraw(db, account, payload.amount)
    return TransactionPublic.model_validate(txn)


@router.post("/transfer", response_model=TransactionPublic, summary="Transfer money")
def transfer(
    payload: TransferRequest, account: CurrentAccount, db: DbSession
) -> TransactionPublic:
    txn = transaction_service.transfer(
        db, account, payload.to_account_number, payload.amount
    )
    return TransactionPublic.model_validate(txn)


@router.get(
    "",
    response_model=list[TransactionPublic],
    summary="List transaction history",
)
def history(
    account: CurrentAccount,
    db: DbSession,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> list[TransactionPublic]:
    txns = transaction_service.list_transactions(db, account, limit, offset)
    return [TransactionPublic.model_validate(t) for t in txns]
