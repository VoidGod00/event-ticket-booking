import pytest

from tests.conftest import days_from_now, event_data


def test_admin_can_add_an_event(client, admin):
    response = client.post("/api/events", json=event_data(), headers=admin)
    assert response.status_code == 201
    body = response.json()
    assert body["id"] and body["code"] == "CON-001" and body["price"] == "800.00"


def test_events_require_a_token(client):
    assert client.get("/api/events").status_code == 401
    assert client.post("/api/events", json=event_data()).status_code == 401
    bad = {"Authorization": "Bearer not-a-token"}
    assert client.get("/api/events", headers=bad).status_code == 401


def test_only_admins_can_add_update_or_delete(client, user, make_event):
    event = make_event()
    url = f"/api/events/{event['id']}"
    assert client.post("/api/events", json=event_data(code="X"), headers=user).status_code == 403
    assert client.put(url, json=event_data(), headers=user).status_code == 403
    assert client.delete(url, headers=user).status_code == 403


@pytest.mark.parametrize("field", ["code", "name", "venue", "category", "starts_at",
                                   "price", "seats_available"])
def test_every_event_field_is_mandatory(client, admin, field):
    data = event_data()
    del data[field]
    response = client.post("/api/events", json=data, headers=admin)
    assert response.status_code == 422
    assert field in response.json()["detail"]


@pytest.mark.parametrize("overrides", [
    {"code": "   "}, {"name": ""}, {"price": "-1"}, {"seats_available": -1},
    {"seats_available": 1.5}, {"category": "circus"}, {"starts_at": "2030-01-01T10:00:00"},
])
def test_invalid_event_values_are_rejected(client, admin, overrides):
    response = client.post("/api/events", json=event_data(**overrides), headers=admin)
    assert response.status_code == 422


def test_duplicate_code_is_rejected_on_add(client, admin, make_event):
    make_event()
    response = client.post("/api/events", json=event_data(name="Other"), headers=admin)
    assert response.status_code == 409
    assert "CON-001" in response.json()["detail"]


def test_duplicate_code_is_rejected_on_update(client, admin, make_event):
    make_event()
    second = make_event(code="CON-002")
    response = client.put(f"/api/events/{second['id']}", json=event_data(), headers=admin)
    assert response.status_code == 409


def test_admin_can_update_an_event(client, admin, make_event):
    event = make_event()
    response = client.put(f"/api/events/{event['id']}",
                          json=event_data(name="Renamed"), headers=admin)
    assert response.status_code == 200
    assert response.json()["name"] == "Renamed"


def test_list_shows_only_upcoming_events_soonest_first(client, user, make_event):
    make_event(code="LATE", starts_at=days_from_now(20))
    make_event(code="PAST", starts_at=days_from_now(-1))
    make_event(code="SOON", starts_at=days_from_now(2))
    codes = [e["code"] for e in client.get("/api/events", headers=user).json()]
    assert codes == ["SOON", "LATE"]


def test_admin_can_delete_an_event_and_reuse_its_code(client, admin, make_event):
    event = make_event()
    url = f"/api/events/{event['id']}"
    assert client.delete(url, headers=admin).status_code == 204
    assert client.get("/api/events", headers=admin).json() == []
    assert client.delete(url, headers=admin).status_code == 404
    assert client.put(url, json=event_data(), headers=admin).status_code == 404
    make_event()
