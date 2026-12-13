"""Shared fixtures. Tests run against a real PostgreSQL database."""
import os
from datetime import datetime, timedelta, timezone

os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://tickets:tickets@localhost:5432/tickets_test",
)
os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-for-hs256"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.database import Base, engine
from app.main import app


@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    with TestClient(app) as test_client:
        yield test_client
    Base.metadata.drop_all(engine)


def login(client, email, password="password123"):
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture
def make_user(client):
    """Register a user (optionally promoted to admin) and return auth headers."""
    def _make(email="user@example.com", admin=False):
        client.post("/api/auth/register",
                    json={"name": "Test", "email": email, "password": "password123"})
        if admin:
            with engine.begin() as connection:
                connection.execute(text("UPDATE users SET is_admin = true WHERE email = :e"),
                                   {"e": email})
        return login(client, email)
    return _make


@pytest.fixture
def user(make_user):
    return make_user()


@pytest.fixture
def admin(make_user):
    return make_user("admin@example.com", admin=True)


def event_data(**overrides):
    data = {
        "code": "CON-001", "name": "Winter Strings Night", "venue": "Sample Hall",
        "category": "concert", "price": "800.00", "seats_available": 10,
        "starts_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
    }
    return data | overrides


def days_from_now(days):
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


@pytest.fixture
def make_event(client, admin):
    def _make(**overrides):
        response = client.post("/api/events", json=event_data(**overrides), headers=admin)
        assert response.status_code == 201, response.text
        return response.json()
    return _make
