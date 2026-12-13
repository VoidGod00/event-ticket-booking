from concurrent.futures import ThreadPoolExecutor

import pytest

from tests.conftest import days_from_now


def seats(client, headers, event_id):
    events = client.get("/api/events", headers=headers).json()
    return next(e for e in events if e["id"] == event_id)["seats_available"]


def book(client, headers, event_id, tickets):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def test_booking_stores_a_record_and_reduces_seats(client, user, make_event):
    event = make_event(price="250.50")
    response = book(client, user, event["id"], 3)
    assert response.status_code == 201
    booking = response.json()
    assert booking["tickets"] == 3
    assert booking["total_price"] == "751.50"
    assert booking["status"] == "confirmed"
    assert booking["booked_at"] and booking["event"]["id"] == event["id"]
    assert booking["user_id"]
    assert seats(client, user, event["id"]) == 7


def test_can_book_every_remaining_seat(client, user, make_event):
    event = make_event()
    assert book(client, user, event["id"], 10).status_code == 201
    assert seats(client, user, event["id"]) == 0


@pytest.mark.parametrize("tickets", [0, -1, 1.5, "2", True, None, 11])
def test_invalid_ticket_counts_are_rejected_and_seats_unchanged(client, user, make_event, tickets):
    event = make_event()
    response = book(client, user, event["id"], tickets)
    assert response.status_code in (409, 422)
    assert response.json()["detail"]
    assert seats(client, user, event["id"]) == 10


def test_past_events_cannot_be_booked(client, user, make_event):
    event = make_event(starts_at=days_from_now(-1))
    response = book(client, user, event["id"], 1)
    assert response.status_code == 409
    assert "started" in response.json()["detail"]


def test_missing_event_returns_404(client, user):
    assert book(client, user, 999, 1).status_code == 404


def test_parallel_requests_never_oversell(client, user, make_event):
    event = make_event(seats_available=3)
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda _: book(client, user, event["id"], 1), range(8)))
    assert sorted(r.status_code for r in results) == [201] * 3 + [409] * 5
    assert seats(client, user, event["id"]) == 0
