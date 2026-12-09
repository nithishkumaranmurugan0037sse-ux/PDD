import os
import secrets
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "GeneRisk"
    APP_ENV: str = "development"
    PORT: int = 8000
    DEBUG: bool = False
    API_V1_STR: str = "/api"

    # Persistent SQL database URL (SQLite default for local/CI; PostgreSQL for production)
    DATABASE_URL: str = "sqlite:///./generisk.db"

    # CORS (explicit origins; never wildcard '*' when allow_credentials=True)
    CORS_ORIGINS: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173,"
        "https://nithishkumaranmurugan0037sse-ux.github.io"
    )

    # Security: generated dynamically in dev if JWT_SECRET env var is unset
    JWT_SECRET: str = Field(default_factory=lambda: secrets.token_urlsafe(32))
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Supabase (optional cloud sync / auth verification)
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    # Storage
    VCF_STORAGE_BUCKET: str = "genetic-files"
    MAX_UPLOAD_SIZE_BYTES: int = 50 * 1024 * 1024  # 50 MB

    # Uploads directory for temporary local parsing
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")

    @property
    def cors_origin_list(self) -> List[str]:
        origins = [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip() and o.strip() != "*"]
        return origins or ["http://localhost:5173"]


settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
