"""Settings come from environment variables (or backend/.env). Nothing secret is hard-coded."""
from functools import lru_cache

from pydantic import field_validator
from typing import Annotated

from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # "production" hides the interactive API docs and refuses to start without the settings it needs.
    environment: str = "development"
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

    @property
    def production(self) -> bool:
        return self.environment.lower() == "production"

    def problems(self) -> list[str]:
        """Settings that must be right before the API serves real users."""
        out = []
        if not self.auth_configured:
            out.append("Set SUPABASE_URL (or SUPABASE_JWT_SECRET): sign-in can't be verified.")
        if len(self.exec_token) < 32:
            out.append("Set EXEC_TOKEN to a random value of 32+ characters, the same in the execution service.")
        if any(o == "*" or o.startswith("http://") and "localhost" not in o for o in self.cors_origins):
            out.append("CORS_ORIGINS must list your site's https origins, not '*' or plain http.")
        if "localhost" in self.database_url or "127.0.0.1" in self.database_url:
            out.append("DATABASE_URL points at localhost.")
        return out


@lru_cache
def get_settings() -> Settings:
    return Settings()
