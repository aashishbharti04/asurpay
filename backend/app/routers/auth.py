"""Authentication routes: register, login and current-account profile."""

from __future__ import annotations

from fastapi import APIRouter, status

from app.deps import CurrentAccount, DbSession
from app.schemas import (
    AccountPublic,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
)
from app.security import create_access_token
from app.services import account_service

router = APIRouter(prefix="/auth", tags=["auth"])


def _token_response(account) -> TokenResponse:
    token = create_access_token(account.id)
    return TokenResponse(
        access_token=token,
        account=AccountPublic.model_validate(account),
    )


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new account and sign in",
)
def register(payload: RegisterRequest, db: DbSession) -> TokenResponse:
    account = account_service.register(db, payload)
    return _token_response(account)


@router.post("/login", response_model=TokenResponse, summary="Sign in")
def login(payload: LoginRequest, db: DbSession) -> TokenResponse:
    account = account_service.authenticate(db, payload.account_number, payload.pin)
    return _token_response(account)


@router.get("/me", response_model=AccountPublic, summary="Current account profile")
def me(account: CurrentAccount) -> AccountPublic:
    return AccountPublic.model_validate(account)
