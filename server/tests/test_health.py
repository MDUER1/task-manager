from sqlalchemy.exc import SQLAlchemyError

from app.api.routes.health import health_check


class HealthySession:
    def execute(self, _query) -> None:
        return None


class FailingSession:
    def execute(self, _query) -> None:
        raise SQLAlchemyError("db unavailable")


def test_health_check_reports_connected_database():
    response = health_check(db=HealthySession())

    assert response == {
        "status": "ok",
        "database": "connected",
    }


def test_health_check_reports_degraded_database():
    response = health_check(db=FailingSession())

    assert response.status_code == 503
    assert response.body == b'{"status":"degraded","database":"disconnected"}'
