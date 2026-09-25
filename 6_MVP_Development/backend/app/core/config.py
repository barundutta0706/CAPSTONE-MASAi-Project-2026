from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import os
import secrets

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./swasthyamitra.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    # External APIs
    SARVAM_API_KEY: str = ""
    AZURE_OPENAI_KEY: str = ""
    AZURE_OPENAI_ENDPOINT: str = ""
    GEMINI_API_KEY: str = ""

    # OpenAI key (supporting either standard OpenAI or Azure OpenAI)
    OPENAI_API_KEY: str = ""

    # Application Configs
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    # Random secret key for dev mode - production should set this via environment variable
    SECRET_KEY: str = secrets.token_urlsafe(32)
    LOG_LEVEL: str = "DEBUG"
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:8000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001"

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
