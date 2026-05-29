"""Account operations: balance, dashboard summary and account-number change."""

from __future__ import annotations

from fastapi import APIRouter

from app.deps import CurrentAccount, DbSession
from app.schemas import (
    AccountPublic,
    ChangeAccountNumberRequest,
    DashboardSummary,
)
from app.services import account_service, transaction_service

router = APIRouter(prefix="/account", tags=["account"])


@router.get("/balance", response_model=AccountPublic, summary="Check balance")
def balance(account: CurrentAccount) -> AccountPublic:
    return AccountPublic.model_validate(account)


@router.get("/summary", response_model=DashboardSummary, summary="Dashboard summary")
def summary(account: CurrentAccount, db: DbSession) -> DashboardSummary:
    return transaction_service.summary(db, account)


@router.patch(
    "/number",
    response_model=AccountPublic,
    summary="Change account number",
)
def change_number(
    payload: ChangeAccountNumberRequest,
    account: CurrentAccount,
    db: DbSession,
) -> AccountPublic:
    updated = account_service.change_account_number(
        db, account, payload.new_account_number
    )
    return AccountPublic.model_validate(updated)
