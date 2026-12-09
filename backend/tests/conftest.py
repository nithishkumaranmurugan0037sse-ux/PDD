import os
import tempfile
import pytest

# Use a clean temporary SQLite DB for every test session
_TEST_DB_FILE = os.path.join(tempfile.gettempdir(), "generisk_pytest.db")
if os.path.exists(_TEST_DB_FILE):
    os.remove(_TEST_DB_FILE)

os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_FILE}"
os.environ["JWT_SECRET"] = "pytest-ephemeral-secret-key-for-automated-testing-only"
