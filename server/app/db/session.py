from collections.abc import Generator
from threading import Lock

from sqlalchemy import create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings
from app.db.base import Base

settings = get_settings()

engine = create_engine(
    settings.database_url,
    echo=settings.app_env == "development",
    pool_pre_ping=True,
    connect_args={"connect_timeout": settings.database_connect_timeout},
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
_database_bootstrap_lock = Lock()
_database_bootstrapped = False


def ensure_database_schema() -> None:
    global _database_bootstrapped

    if _database_bootstrapped:
        return

    with _database_bootstrap_lock:
        if _database_bootstrapped:
            return

        Base.metadata.create_all(bind=engine)
        _database_bootstrapped = True


def get_db() -> Generator[Session, None, None]:
    try:
        ensure_database_schema()
    except SQLAlchemyError:
        # Allow request handlers such as /health to report the degraded state.
        pass

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
