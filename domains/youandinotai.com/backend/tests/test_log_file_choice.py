"""A trial start of the app (APP_ENV=test) leaves the API's own log file alone.

The T5500 updater loads the app once with each new package set while the live
API runs beside it. Two processes holding one rotating log on Windows stop it
from rotating.
"""

import os
import subprocess
import sys
from pathlib import Path

import pytest

from app import logging_config

BACKEND = Path(__file__).resolve().parents[1]


@pytest.fixture
def default_log(tmp_path, monkeypatch):
    path = tmp_path / "dateapp-api.log"
    monkeypatch.setattr(logging_config, "DEFAULT_LOG_FILE", str(path))
    return path


@pytest.mark.parametrize("value", ["test", "TEST", " test "])
def test_a_trial_start_does_not_pick_the_api_log(default_log, monkeypatch, value):
    monkeypatch.setenv("APP_ENV", value)
    assert logging_config.resolve_log_file() is None


@pytest.mark.parametrize("value", ["production", "development", "", None])
def test_the_live_api_still_keeps_its_log(default_log, monkeypatch, value):
    if value is None:
        monkeypatch.delenv("APP_ENV", raising=False)
    else:
        monkeypatch.setenv("APP_ENV", value)
    assert logging_config.resolve_log_file() == str(default_log)


def test_a_path_asked_for_by_name_is_used_in_a_trial_too(tmp_path, monkeypatch):
    monkeypatch.setenv("APP_ENV", "test")
    wanted = str(tmp_path / "mine.log")
    assert logging_config.resolve_log_file(wanted) == wanted


def test_loading_the_whole_app_as_the_updater_does_opens_no_log(tmp_path):
    log = tmp_path / "dateapp-api.log"
    code = (
        "from app import logging_config\n"
        f"logging_config.DEFAULT_LOG_FILE = {str(log)!r}\n"
        "import app.main\n"
    )
    env = {**os.environ, "APP_ENV": "test", "JWT_SECRET": "x" * 64}
    done = subprocess.run(
        [sys.executable, "-c", code],
        cwd=BACKEND,
        env=env,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert done.returncode == 0, done.stderr[-2000:]
    assert not log.exists()
