"""Domain-level exceptions.

Services raise these framework-agnostic errors; a single exception handler in
``main.py`` maps them to HTTP responses. This keeps business logic decoupled
from the web layer.
"""

from __future__ import annotations


class DomainError(Exception):
    """Base class for all expected business-rule violations."""

    status_code: int = 400
    code: str = "domain_error"

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or self.__doc__)
        self.message = message or (self.__doc__ or "Request could not be processed.")


class AccountAlreadyExists(DomainError):
    """An account with this account number already exists."""

    status_code = 409
    code = "account_exists"


class AccountNotFound(DomainError):
    """The requested account could not be found."""

    status_code = 404
    code = "account_not_found"


class InvalidCredentials(DomainError):
    """The account number or PIN is incorrect."""

    status_code = 401
    code = "invalid_credentials"


class InsufficientFunds(DomainError):
    """The account does not have enough available balance for this operation."""

    status_code = 422
    code = "insufficient_funds"


class InvalidAmount(DomainError):
    """The amount must be a positive value within the allowed limits."""

    status_code = 422
    code = "invalid_amount"


class SelfTransferNotAllowed(DomainError):
    """You cannot transfer money to your own account."""

    status_code = 422
    code = "self_transfer"


class BelowMinimumDeposit(DomainError):
    """The initial deposit is below the required minimum."""

    status_code = 422
    code = "below_minimum_deposit"
