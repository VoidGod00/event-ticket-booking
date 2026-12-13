# Test report

Run on 2026-12-13.

## Backend (pytest, real PostgreSQL)
```
============================= test session starts ==============================
platform linux -- Python 3.13.18, pytest-9.1.1, pluggy-1.6.0 -- /usr/local/bin/python
cachedir: .pytest_cache
rootdir: /home/claude/event-ticket-booking/backend
plugins: anyio-4.15.1, platformdirs-4.13.5, cov-7.1.0
collecting ... collected 70 items

tests/test_auth.py::test_register_creates_a_normal_user PASSED           [  1%]
tests/test_auth.py::test_register_cannot_grant_admin PASSED              [  2%]
tests/test_auth.py::test_duplicate_email_is_rejected_ignoring_case PASSED [  4%]
tests/test_auth.py::test_short_password_is_rejected_with_a_readable_message PASSED [  5%]
tests/test_auth.py::test_password_longer_than_bcrypt_limit_is_rejected PASSED [  7%]
tests/test_auth.py::test_login_returns_a_token PASSED                    [  8%]
tests/test_auth.py::test_wrong_password_and_unknown_email_are_rejected PASSED [ 10%]
tests/test_booking.py::test_booking_stores_a_record_and_reduces_seats PASSED [ 11%]
tests/test_booking.py::test_can_book_every_remaining_seat PASSED         [ 12%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[0] PASSED [ 14%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[-1] PASSED [ 15%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[1.5] PASSED [ 17%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[2] PASSED [ 18%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[True] PASSED [ 20%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[None] PASSED [ 21%]
tests/test_booking.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[11] PASSED [ 22%]
tests/test_booking.py::test_past_events_cannot_be_booked PASSED          [ 24%]
tests/test_booking.py::test_missing_event_returns_404 PASSED             [ 25%]
tests/test_booking.py::test_parallel_requests_never_oversell PASSED      [ 27%]
tests/test_cancel.py::test_users_see_only_their_own_bookings PASSED      [ 28%]
tests/test_cancel.py::test_cancelling_marks_the_booking_and_returns_seats PASSED [ 30%]
tests/test_cancel.py::test_a_booking_cannot_be_cancelled_twice PASSED    [ 31%]
tests/test_cancel.py::test_only_the_owner_can_cancel PASSED              [ 32%]
tests/test_cancel.py::test_cannot_cancel_after_the_event_starts PASSED   [ 34%]
tests/test_cancel.py::test_later_price_changes_do_not_alter_the_total PASSED [ 35%]
tests/test_cancel.py::test_deleting_an_event_cancels_but_keeps_its_bookings PASSED [ 37%]
tests/test_events.py::test_admin_can_add_an_event PASSED                 [ 38%]
tests/test_events.py::test_events_require_a_token PASSED                 [ 40%]
tests/test_events.py::test_only_admins_can_add_update_or_delete PASSED   [ 41%]
tests/test_events.py::test_every_event_field_is_mandatory[code] PASSED   [ 42%]
tests/test_events.py::test_every_event_field_is_mandatory[name] PASSED   [ 44%]
tests/test_events.py::test_every_event_field_is_mandatory[venue] PASSED  [ 45%]
tests/test_events.py::test_every_event_field_is_mandatory[category] PASSED [ 47%]
tests/test_events.py::test_every_event_field_is_mandatory[starts_at] PASSED [ 48%]
tests/test_events.py::test_every_event_field_is_mandatory[price] PASSED  [ 50%]
tests/test_events.py::test_every_event_field_is_mandatory[seats_available] PASSED [ 51%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides0] PASSED [ 52%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides1] PASSED [ 54%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides2] PASSED [ 55%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides3] PASSED [ 57%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides4] PASSED [ 58%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides5] PASSED [ 60%]
tests/test_events.py::test_invalid_event_values_are_rejected[overrides6] PASSED [ 61%]
tests/test_events.py::test_duplicate_code_is_rejected_on_add PASSED      [ 62%]
tests/test_events.py::test_duplicate_code_is_rejected_on_update PASSED   [ 64%]
tests/test_events.py::test_admin_can_update_an_event PASSED              [ 65%]
tests/test_events.py::test_list_shows_only_upcoming_events_soonest_first PASSED [ 67%]
tests/test_events.py::test_admin_can_delete_an_event_and_reuse_its_code PASSED [ 68%]
tests/test_search.py::test_search_filters[params0-expected0] PASSED      [ 70%]
tests/test_search.py::test_search_filters[params1-expected1] PASSED      [ 71%]
tests/test_search.py::test_search_filters[params2-expected2] PASSED      [ 72%]
tests/test_search.py::test_search_filters[params3-expected3] PASSED      [ 74%]
tests/test_search.py::test_search_filters[params4-expected4] PASSED      [ 75%]
tests/test_search.py::test_search_filters[params5-expected5] PASSED      [ 77%]
tests/test_search.py::test_search_filters[params6-expected6] PASSED      [ 78%]
tests/test_search.py::test_search_filters[params7-expected7] PASSED      [ 80%]
tests/test_search.py::test_search_filters[params8-expected8] PASSED      [ 81%]
tests/test_search.py::test_search_by_date_range PASSED                   [ 82%]
tests/test_search.py::test_reversed_ranges_are_rejected[params0] PASSED  [ 84%]
tests/test_search.py::test_reversed_ranges_are_rejected[params1] PASSED  [ 85%]
tests/test_seats_and_admin.py::test_admin_can_add_seats PASSED           [ 87%]
tests/test_seats_and_admin.py::test_normal_users_cannot_add_seats PASSED [ 88%]
tests/test_seats_and_admin.py::test_invalid_seat_numbers_are_rejected[0] PASSED [ 90%]
tests/test_seats_and_admin.py::test_invalid_seat_numbers_are_rejected[-5] PASSED [ 91%]
tests/test_seats_and_admin.py::test_invalid_seat_numbers_are_rejected[2.5] PASSED [ 92%]
tests/test_seats_and_admin.py::test_invalid_seat_numbers_are_rejected[5] PASSED [ 94%]
tests/test_seats_and_admin.py::test_invalid_seat_numbers_are_rejected[1000000] PASSED [ 95%]
tests/test_seats_and_admin.py::test_add_seats_to_missing_event PASSED    [ 97%]
tests/test_seats_and_admin.py::test_make_admin_promotes_a_registered_user PASSED [ 98%]
tests/test_seats_and_admin.py::test_make_admin_reports_unknown_email PASSED [100%]

================================ tests coverage ================================
_______________ coverage: platform linux, python 3.13.18-final-0 _______________

Name                       Stmts   Miss  Cover
----------------------------------------------
app/__init__.py                0      0   100%
app/config.py                  7      0   100%
app/database.py               11      0   100%
app/deps.py                   19      1    95%
app/errors.py                 13      0   100%
app/main.py                   23      0   100%
app/make_admin.py             15      5    67%
app/models.py                 39      0   100%
app/routers/__init__.py        0      0   100%
app/routers/auth.py           14      0   100%
app/routers/bookings.py       14      0   100%
app/routers/events.py         31      0   100%
app/schemas.py                78      0   100%
app/security.py               20      0   100%
app/services/__init__.py       0      0   100%
app/services/auth.py          21      0   100%
app/services/bookings.py      36      0   100%
app/services/events.py        50      0   100%
----------------------------------------------
TOTAL                        391      6    98%
============================= 70 passed in 56.15s ==============================
```

## Frontend (Vitest)
```

 RUN  v5.1.2 /home/claude/event-ticket-booking/frontend
      Coverage enabled with v8

 ✓ src/test/admin.test.jsx > normal users cannot open the admin page 118ms
 ✓ src/test/admin.test.jsx > every field of the event form is mandatory 15ms
 ✓ src/test/admin.test.jsx > an incomplete form is not sent 35ms
 ✓ src/test/admin.test.jsx > adds an event 190ms
 ✓ src/test/admin.test.jsx > shows the duplicate code error 171ms
 ✓ src/test/admin.test.jsx > edits an event 77ms
 ✓ src/test/admin.test.jsx > adds seats 43ms
 ✓ src/test/admin.test.jsx > deletes only after confirmation 38ms
 ✓ src/test/events.test.jsx > shows upcoming events with a picture 123ms
 ✓ src/test/events.test.jsx > booking sends the ticket count and confirms 72ms
 ✓ src/test/events.test.jsx > a rejected booking shows the reason 40ms
 ✓ src/test/events.test.jsx > booking is disabled when sold out or already started 24ms
 ✓ src/test/events.test.jsx > the search panel is hidden until Search is clicked 35ms
 ✓ src/test/events.test.jsx > side filters and search are sent together 108ms
 ✓ src/test/events.test.jsx > an empty result says so 11ms
 ✓ src/test/events.test.jsx > admin link appears only for admins 9ms
 ✓ src/test/events.test.jsx > logging out returns to the login page 22ms
 ✓ src/test/auth.test.jsx > Login and Register are side by side with both forms closed 70ms
 ✓ src/test/auth.test.jsx > clicking a tab opens its form, highlights it and clicking again closes it 43ms
 ✓ src/test/auth.test.jsx > logging in opens the events dashboard 136ms
 ✓ src/test/auth.test.jsx > registering logs the new user in 114ms
 ✓ src/test/auth.test.jsx > a failed login shows the server message 75ms
 ✓ src/test/auth.test.jsx > visitors are sent to the login page 4ms
 ✓ src/test/bookings.test.jsx > lists bookings with pictures and offers Cancel only when allowed 118ms
 ✓ src/test/bookings.test.jsx > cancelling calls the API and reloads 34ms
 ✓ src/test/bookings.test.jsx > a failed cancellation shows the reason 20ms
 ✓ src/test/bookings.test.jsx > says when there are no bookings 7ms

 Test Files  4 passed (4)
      Tests  27 passed (27)
   Start at  13:39:48
   Duration  4.58s (tests 44%, environment 37%, setup 10%, import 5%, worker 2%, transform 1%)


 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.28 |    92.07 |   92.18 |   99.38 |                   
 src               |   95.74 |       90 |    92.3 |     100 |                   
  api.js           |    92.3 |    92.85 |      50 |     100 | 9                 
  auth.jsx         |   95.23 |       50 |     100 |     100 | 28                
 src/components    |     100 |    97.29 |     100 |     100 |                   
  ...nEventRow.jsx |     100 |       50 |     100 |     100 | 8                 
 src/pages         |   93.39 |    88.63 |   88.57 |   98.88 |                   
  AdminPage.jsx    |    90.9 |       80 |      80 |   96.29 | 53                
  BookingsPage.jsx |   94.11 |     87.5 |   85.71 |     100 | 41                
  EventsPage.jsx   |    92.3 |    83.33 |    92.3 |     100 | 16-17             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 95.28% ( 182/191 )
Branches     : 92.07% ( 93/101 )
Functions    : 92.18% ( 59/64 )
Lines        : 99.38% ( 161/162 )
================================================================================
```
