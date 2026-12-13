import pytest

from app.make_admin import make_admin
from tests.conftest import login


def add_seats(client, headers, event_id, seats):
    return client.post(f"/api/events/{event_id}/add-seats", json={"seats": seats}, headers=headers)


def test_admin_can_add_seats(client, admin, make_event):
    response = add_seats(client, admin, make_event()["id"], 50)
    assert response.status_code == 200
    assert response.json()["seats_available"] == 60


def test_normal_users_cannot_add_seats(client, user, make_event):
    assert add_seats(client, user, make_event()["id"], 5).status_code == 403


@pytest.mark.parametrize("seats", [0, -5, 2.5, "5", 1_000_000])
def test_invalid_seat_numbers_are_rejected(client, admin, make_event, seats):
    event = make_event()
    assert add_seats(client, admin, event["id"], seats).status_code in (409, 422)


def test_add_seats_to_missing_event(client, admin):
    assert add_seats(client, admin, 999, 5).status_code == 404


def test_make_admin_promotes_a_registered_user(client, user):
    assert make_admin("USER@example.com") is True
    response = client.post("/api/auth/login",
                           json={"email": "user@example.com", "password": "password123"})
    assert response.json()["user"]["is_admin"] is True


def test_make_admin_reports_unknown_email(client):
    assert make_admin("nobody@example.com") is False
