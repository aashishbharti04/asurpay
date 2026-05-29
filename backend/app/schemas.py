"""Pydantic request/response schemas.

These are the validation boundary of the API: every value a client sends is
checked here before any business logic runs (length, digits-only, positive
amounts, sane limits), which is the first line of defence against bad input.
"""

from __future__ import annotations

import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.config import settings
from app.models import TransactionType

_DIGITS = re.compile(r"^\d+$")


def _validate_account_number(value: str) -> str:
    value = value.strip()
    if not _DIGITS.match(value):
        raise ValueError("Account number must contain digits only.")
    lo, hi = settings.account_number_min_length, settings.account_number_max_length
    if not (lo <= len(value) <= hi):
        raise ValueError(f"Account number must be {lo}-{hi} digits long.")
    return value


def _validate_pin(value: str) -> str:
    value = value.strip()
    if not _DIGITS.match(value):
        raise ValueError("PIN must contain digits only.")
    lo, hi = settings.pin_min_length, settings.pin_max_length
    if not (lo <= len(value) <= hi):
        raise ValueError(f"PIN must be {lo}-{hi} digits long.")
    return value


def _validate_amount(value: int) -> int:
    if value <= 0:
        raise ValueError("Amount must be greater than zero.")
    if value > settings.max_transaction_amount:
        raise ValueError(
            f"Amount exceeds the per-transaction limit of "
            f"{settings.max_transaction_amount}."
        )
    return value


# --- Auth ------------------------------------------------------------------


class RegisterRequest(BaseModel):
    account_number: str = Field(..., examples=["1012"])
    name: str = Field(..., min_length=2, max_length=80, examples=["Aashish Bharti"])
    pin: str = Field(..., examples=["4321"])
    initial_deposit: int = Field(..., examples=[5000])

    _v_acct = field_validator("account_number")(_validate_account_number)
    _v_pin = field_validator("pin")(_validate_pin)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("Name cannot be empty.")
        return value

    @field_validator("initial_deposit")
    @classmethod
    def _check_deposit(cls, value: int) -> int:
        if value < settings.initial_min_deposit:
            raise ValueError(
                f"Initial deposit must be at least {settings.initial_min_deposit}."
            )
        return _validate_amount(value)


class LoginRequest(BaseModel):
    account_number: str
    pin: str

    _v_acct = field_validator("account_number")(_validate_account_number)
    _v_pin = field_validator("pin")(_validate_pin)


class AccountPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    account_number: str
    name: str
    balance: int
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    account: AccountPublic


# --- Transactions ----------------------------------------------------------


class AmountRequest(BaseModel):
    amount: int = Field(..., examples=[500])

    _v_amount = field_validator("amount")(_validate_amount)


class TransferRequest(BaseModel):
    to_account_number: str
    amount: int = Field(..., examples=[500])

    _v_acct = field_validator("to_account_number")(_validate_account_number)
    _v_amount = field_validator("amount")(_validate_amount)


class ChangeAccountNumberRequest(BaseModel):
    new_account_number: str

    _v_acct = field_validator("new_account_number")(_validate_account_number)


class TransactionPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    type: TransactionType
    amount: int
    balance_after: int
    counterparty_account: str | None
    description: str | None
    created_at: datetime


class DashboardSummary(BaseModel):
    account: AccountPublic
    total_deposited: int
    total_withdrawn: int
    transaction_count: int
    recent_transactions: list[TransactionPublic]


class MessageResponse(BaseModel):
    message: str


class ErrorResponse(BaseModel):
    code: str
    message: str
