import pytest
from pydantic import ValidationError

from app.schemas.task import TaskCreate


def test_task_create_trims_title_whitespace():
    payload = TaskCreate(title="  New task  ")

    assert payload.title == "New task"


def test_task_create_rejects_whitespace_only_title():
    with pytest.raises(ValidationError):
        TaskCreate(title="   ")
