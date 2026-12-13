from tests.conftest import days_from_now, event_data
from tests.test_booking import book, seats


def my_bookings(client, headers):
    return client.get("/api/bookings/me", headers=headers).json()


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def test_users_see_only_their_own_bookings(client, user, make_user, make_event):
    event = make_event()
    book(client, user, event["id"], 1)
    other = make_user("other@example.com")
    assert my_bookings(client, other) == []
    mine = my_bookings(client, user)
    assert len(mine) == 1 and mine[0]["can_cancel"] is True


def test_cancelling_marks_the_booking_and_returns_seats(client, user, make_event):
    event = make_event()
    booking = book(client, user, event["id"], 4).json()
    response = cancel(client, user, booking["id"])
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert response.json()["can_cancel"] is False
    assert seats(client, user, event["id"]) == 10


def test_a_booking_cannot_be_cancelled_twice(client, user, make_event):
    event = make_event()
    booking = book(client, user, event["id"], 4).json()
    cancel(client, user, booking["id"])
    assert cancel(client, user, booking["id"]).status_code == 409
    assert seats(client, user, event["id"]) == 10


def test_only_the_owner_can_cancel(client, user, admin, make_event):
    booking = book(client, user, make_event()["id"], 1).json()
    assert cancel(client, admin, booking["id"]).status_code == 403
    assert cancel(client, user, 999).status_code == 404


def test_cannot_cancel_after_the_event_starts(client, user, admin, make_event):
    event = make_event()
    booking = book(client, user, event["id"], 1).json()
    client.put(f"/api/events/{event['id']}",
               json=event_data(starts_at=days_from_now(-1), seats_available=9), headers=admin)
    assert cancel(client, user, booking["id"]).status_code == 409
    assert my_bookings(client, user)[0]["can_cancel"] is False


def test_later_price_changes_do_not_alter_the_total(client, user, admin, make_event):
    event = make_event()
    book(client, user, event["id"], 2)
    client.put(f"/api/events/{event['id']}", json=event_data(price="999"), headers=admin)
    assert my_bookings(client, user)[0]["total_price"] == "1600.00"


def test_deleting_an_event_cancels_but_keeps_its_bookings(client, user, admin, make_event):
    event = make_event()
    booking = book(client, user, event["id"], 2).json()
    client.delete(f"/api/events/{event['id']}", headers=admin)
    kept = my_bookings(client, user)
    assert kept[0]["id"] == booking["id"] and kept[0]["status"] == "cancelled"
