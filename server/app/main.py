import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

import app.models  # noqa: F401
from app.api.router import api_router
from app.core.config import get_settings
from app.db.session import ensure_database_schema

settings = get_settings()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        # Bootstrap tables so the starter app works immediately with Postgres.
        ensure_database_schema()
    except SQLAlchemyError as exc:
        logger.warning(
            "Skipping database bootstrap during startup because the database is unavailable: %s",
            exc,
        )
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root() -> dict[str, str]:
    return {
        "message": "Task Tracker API is running.",
        "docs": "/docs",
    }
