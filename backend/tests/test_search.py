import pytest

from tests.conftest import days_from_now


@pytest.fixture
def catalogue(make_event):
    make_event(code="C1", name="Winter Strings", venue="Pune Hall", category="concert",
               price="800", starts_at=days_from_now(5))
    make_event(code="T1", name="The Last Letter", venue="Mumbai Theatre", category="theatre",
               price="500", starts_at=days_from_now(15))
    make_event(code="S1", name="City Final 100%", venue="Kochi Stadium", category="sports",
               price="350", starts_at=days_from_now(25))
    make_event(code="OLD", name="Old Strings", price="100", starts_at=days_from_now(-3))


def codes(client, user, **params):
    response = client.get("/api/events/search", params=params, headers=user)
    assert response.status_code == 200, response.text
    return [e["code"] for e in response.json()]


@pytest.mark.parametrize("params, expected", [
    ({"name": "strings"}, ["C1"]),
    ({"venue": "THEATRE"}, ["T1"]),
    ({"category": "sports"}, ["S1"]),
    ({"min_price": 400}, ["C1", "T1"]),
    ({"max_price": 500}, ["T1", "S1"]),
    ({"min_price": 500, "max_price": 500}, ["T1"]),
    ({"name": "%"}, ["S1"]),
    ({"name": "strings", "category": "theatre"}, []),
    ({}, ["C1", "T1", "S1"]),
])
def test_search_filters(client, user, catalogue, params, expected):
    assert codes(client, user, **params) == expected


def test_search_by_date_range(client, user, catalogue):
    assert codes(client, user, date_from=days_from_now(10), date_to=days_from_now(20)) == ["T1"]


@pytest.mark.parametrize("params", [
    {"min_price": 500, "max_price": 100},
    {"date_from": "2030-02-01T00:00:00Z", "date_to": "2030-01-01T00:00:00Z"},
])
def test_reversed_ranges_are_rejected(client, user, params):
    response = client.get("/api/events/search", params=params, headers=user)
    assert response.status_code == 422
