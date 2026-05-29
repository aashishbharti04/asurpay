"""Application configuration.

All settings are loaded from environment variables (or a local ``.env`` file)
via :class:`pydantic_settings.BaseSettings`. Nothing secret is ever hard-coded
in source — see ``.env.example`` for the full list of supported keys.
"""

from __future__ import annotations

from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Strongly-typed application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # --- General -----------------------------------------------------------
    app_name: str = "AsurPay"
    app_env: str = "development"  # development | production | test
    api_prefix: str = "/api"

    # --- Security ----------------------------------------------------------
    # NEVER commit a real secret. Generate one with:
    #   python -c "import secrets; print(secrets.token_urlsafe(48))"
    secret_key: str = "change-me-in-production-use-a-long-random-value"
    access_token_expire_minutes: int = 60
    jwt_algorithm: str = "HS256"

    # --- Database ----------------------------------------------------------
    # Defaults to a zero-config local SQLite file. For production set, e.g.:
    #   DATABASE_URL=mysql+pymysql://user:pass@localhost:3306/atm_machine
    database_url: str = "sqlite:///./asurpay.db"

    # --- CORS --------------------------------------------------------------
    # Comma-separated list of allowed browser origins for the SPA.
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # --- Banking rules -----------------------------------------------------
    currency_symbol: str = "₹"  # ₹
    currency_code: str = "INR"
    minimum_balance: int = 1000
    initial_min_deposit: int = 1000
    max_transaction_amount: int = 10_000_000

    # --- Validation rules --------------------------------------------------
    account_number_min_length: int = 4
    account_number_max_length: int = 6
    pin_min_length: int = 4
    pin_max_length: int = 6

    # --- Demo data ---------------------------------------------------------
    seed_on_startup: bool = True

    @field_validator("cors_origins")
    @classmethod
    def _strip_origins(cls, value: str) -> str:
        return value.strip()

    @property
    def cors_origin_list(self) -> list[str]:
        """Return CORS origins as a clean list."""
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    """Return a cached :class:`Settings` instance (read once per process)."""
    return Settings()


settings = get_settings()
