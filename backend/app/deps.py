"""Reusable FastAPI dependencies (current authenticated account)."""

from __future__ import annotations

from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Account
from app.security import decode_access_token
from app.services import account_service

_bearer = HTTPBearer(auto_error=True, description="JWT access token")

_CREDENTIALS_ERROR = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail={"code": "invalid_token", "message": "Could not validate credentials."},
    headers={"WWW-Authenticate": "Bearer"},
)


def get_current_account(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> Account:
    """Resolve the account referenced by a valid bearer token."""
    try:
        payload = decode_access_token(credentials.credentials)
        account_id = int(payload.get("sub", ""))
    except (jwt.PyJWTError, ValueError, TypeError):
        raise _CREDENTIALS_ERROR from None

    account = account_service.get_by_id(db, account_id)
    if account is None:
        raise _CREDENTIALS_ERROR
    return account


CurrentAccount = Annotated[Account, Depends(get_current_account)]
DbSession = Annotated[Session, Depends(get_db)]
