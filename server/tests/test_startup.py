from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

import app.main as main_module


def test_app_starts_when_database_bootstrap_fails(monkeypatch):
    def fail_bootstrap() -> None:
        raise SQLAlchemyError("db unavailable")

    monkeypatch.setattr(main_module, "ensure_database_schema", fail_bootstrap)

    with TestClient(main_module.app) as client:
        response = client.get("/")

    assert response.status_code == 200
    assert response.json()["message"] == "Task Tracker API is running."
