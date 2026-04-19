import re

from app.core.config import Settings


def test_development_cors_regex_allows_local_network_origins():
    settings = Settings(app_env="development")

    assert settings.cors_origin_regex is not None
    assert re.fullmatch(settings.cors_origin_regex, "http://127.0.0.1:5173")
    assert re.fullmatch(settings.cors_origin_regex, "http://192.168.1.24:5173")
    assert not re.fullmatch(settings.cors_origin_regex, "https://example.com")
