from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Task Tracker API"
    app_env: str = "development"
    database_url: str = "postgresql+psycopg://postgres:postgres@db:5432/task_tracker"
    database_connect_timeout: int = 5
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def cors_origin_regex(self) -> str | None:
        if self.app_env != "development":
            return None

        return (
            r"https?://("
            r"localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|"
            r"10(?:\.\d{1,3}){3}|"
            r"192\.168(?:\.\d{1,3}){2}|"
            r"172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}"
            r")(?::\d+)?$"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
