from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    app_name: str = "Sahachaara"
    app_version: str = "0.1.0"
    debug: bool = False
    environment: str = "development"

    # Database
    database_url: str = "postgresql://postgres:password@localhost:5432/sahachaara"

    # Security
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 60 * 24  # 24 hours

    # CORS
    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Saha AI Small Language Model (SLM) & Debug Settings
    saha_ai_model: str = "qwen3-4b"
    saha_ai_base_url: str = "https://api.together.xyz/v1"
    saha_ai_api_key: str = ""
    debug_ai: bool = True
    # Navigation V2 External Services
    valhalla_url: str = "https://valhalla1.openstreetmap.de"
    nominatim_url: str = "https://nominatim.openstreetmap.org"
    open_meteo_url: str = "https://api.open-meteo.com"


settings = Settings()


