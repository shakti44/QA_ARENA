"""Settings come from environment variables (or backend/.env). Nothing secret is hard-coded."""
from functools import lru_cache

from pydantic import field_validator
from typing import Annotated

from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "postgresql+asyncpg://localhost:5432/qa_arena"
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000", "http://localhost:3001"]

    # Supabase Auth. Tokens are verified with the project's public signing keys (JWKS) fetched from
    # SUPABASE_URL, or with SUPABASE_JWT_SECRET for projects still on the legacy shared secret.
    supabase_url: str = ""
    supabase_jwt_secret: str = ""
    supabase_jwt_audience: str = "authenticated"

    # Execution service (../execution-service). Learner code is only ever sent there, never run here.
    exec_url: str = "http://127.0.0.1:8100"
    exec_token: str = ""

    @field_validator("cors_origins", mode="before")
    @classmethod
    def split_origins(cls, v):
        return [o.strip() for o in v.split(",") if o.strip()] if isinstance(v, str) else v

    @property
    def jwt_issuer(self) -> str | None:
        return f"{self.supabase_url.rstrip('/')}/auth/v1" if self.supabase_url else None

    @property
    def auth_configured(self) -> bool:
        return bool(self.supabase_url or self.supabase_jwt_secret)


@lru_cache
def get_settings() -> Settings:
    return Settings()
