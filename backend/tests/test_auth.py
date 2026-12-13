from tests.conftest import login

NEW_USER = {"name": "Asha", "email": "asha@example.com", "password": "password123"}


def test_register_creates_a_normal_user(client):
    response = client.post("/api/auth/register", json=NEW_USER)
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "asha@example.com"
    assert body["is_admin"] is False
    assert "password" not in body and "password_hash" not in body


def test_register_cannot_grant_admin(client):
    response = client.post("/api/auth/register", json=NEW_USER | {"is_admin": True})
    assert response.json()["is_admin"] is False


def test_duplicate_email_is_rejected_ignoring_case(client):
    client.post("/api/auth/register", json=NEW_USER)
    response = client.post("/api/auth/register", json=NEW_USER | {"email": "ASHA@example.com"})
    assert response.status_code == 409
    assert "already registered" in response.json()["detail"]


def test_short_password_is_rejected_with_a_readable_message(client):
    response = client.post("/api/auth/register", json=NEW_USER | {"password": "short"})
    assert response.status_code == 422
    assert "password" in response.json()["detail"]


def test_password_longer_than_bcrypt_limit_is_rejected(client):
    response = client.post("/api/auth/register", json=NEW_USER | {"password": "x" * 73})
    assert response.status_code == 422


def test_login_returns_a_token(client):
    client.post("/api/auth/register", json=NEW_USER)
    response = client.post("/api/auth/login",
                           json={"email": NEW_USER["email"], "password": NEW_USER["password"]})
    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["user"]["name"] == "Asha"
    assert login(client, NEW_USER["email"])["Authorization"].startswith("Bearer ")


def test_wrong_password_and_unknown_email_are_rejected(client):
    client.post("/api/auth/register", json=NEW_USER)
    for email in (NEW_USER["email"], "nobody@example.com"):
        response = client.post("/api/auth/login", json={"email": email, "password": "wrong-pass"})
        assert response.status_code == 401
