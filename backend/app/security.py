"""Security primitives: PIN hashing and JWT access tokens.

PINs are never stored in plain text. We use PBKDF2-HMAC-SHA256 from the Python
standard library (no native build step, works everywhere) with a per-account
random salt and a constant-time comparison to resist timing attacks.
"""

from __future__ import annotations

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt

from app.config import settings

_PBKDF2_ITERATIONS = 240_000
_SALT_BYTES = 16


def hash_pin(pin: str, salt: str | None = None) -> tuple[str, str]:
    """Hash a PIN, returning ``(hash_hex, salt_hex)``.

    A new random salt is generated when one is not supplied.
    """
    salt = salt or secrets.token_hex(_SALT_BYTES)
    derived = hashlib.pbkdf2_hmac(
        "sha256", pin.encode("utf-8"), bytes.fromhex(salt), _PBKDF2_ITERATIONS
    )
    return derived.hex(), salt


def verify_pin(pin: str, pin_hash: str, salt: str) -> bool:
    """Return ``True`` if ``pin`` matches the stored hash (constant time)."""
    candidate, _ = hash_pin(pin, salt)
    return hmac.compare_digest(candidate, pin_hash)


def create_access_token(
    subject: str | int, expires_minutes: int | None = None
) -> str:
    """Create a signed JWT whose ``sub`` claim is ``subject``."""
    expire_minutes = expires_minutes or settings.access_token_expire_minutes
    now = datetime.now(timezone.utc)
    payload: dict[str, Any] = {
        "sub": str(subject),
        "iat": now,
        "exp": now + timedelta(minutes=expire_minutes),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT, raising ``jwt.PyJWTError`` on failure."""
    return jwt.decode(
        token, settings.secret_key, algorithms=[settings.jwt_algorithm]
    )
