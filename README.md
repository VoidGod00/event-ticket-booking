# Event Ticket Booking System

A full-stack app for browsing events and booking tickets, built as a TDD kata. Users register, search upcoming events, book tickets and cancel their bookings. Admins add, edit and delete events and add seats.

**Stack:** FastAPI, SQLAlchemy and PostgreSQL (backend); React, Tailwind CSS and Vite (frontend); pytest and Vitest (tests).

## Set up and run

You need Python 3.11+, Node.js 22+ and PostgreSQL 14+.

### 1. Database
Run in `psql` as a PostgreSQL superuser:
```sql
CREATE USER tickets PASSWORD 'tickets';
CREATE DATABASE tickets OWNER tickets;
CREATE DATABASE tickets_test OWNER tickets;
```
The `tickets_test` database is wiped by the tests. Never point the tests at real data.

### 2. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then set SECRET_KEY to a long random value
uvicorn app.main:app --reload
```
The API runs at http://localhost:8000, with interactive docs at `/docs`. Tables are created on start.

### 3. Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

### 4. Make an admin
Register in the app, then run this in `backend/` and log in again:
```bash
python -m app.make_admin you@example.com
```

## Tests
```bash
cd backend && python -m pytest --cov=app
cd frontend && npm run coverage
```
Results are in [docs/test-report.md](docs/test-report.md).

## API
All endpoints except register and login need `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
|---|---|---|
| POST `/api/auth/register` | anyone | Create an account |
| POST `/api/auth/login` | anyone | Get a token |
| GET `/api/events` | user | Upcoming events |
| GET `/api/events/search` | user | Filter by `name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price` |
| POST `/api/events` | admin | Add an event |
| PUT `/api/events/{id}` | admin | Update an event |
| DELETE `/api/events/{id}` | admin | Delete an event |
| POST `/api/events/{id}/book` | user | `{ "tickets": 2 }` |
| POST `/api/events/{id}/add-seats` | admin | `{ "seats": 50 }` |
| GET `/api/bookings/me` | user | Own bookings |
| POST `/api/bookings/{id}/cancel` | owner | Cancel a booking |

## Design decisions
- **Layers:** routers handle HTTP, services hold business rules, models map tables.
- **No overselling:** booking, cancelling and seat changes lock the event row.
- **Deleting an event** hides it and keeps its bookings. Bookings for events that have not started are marked cancelled.
- **Admins** are created with a script, so no API request can grant admin rights.
- **Search** covers upcoming events only.
- **Event pictures** are one illustration per category, so events need no extra field.

## Known limitations
- The admin page lists upcoming events only.
- Saving an edit overwrites the seat count with the value in the form, even if tickets were booked while it was open.
- No database migrations; tables are created on start.

## Screenshots
| | |
|---|---|
| Login | ![Login](docs/screenshots/login.png) |
| Events | ![Events](docs/screenshots/events.png) |
| My Bookings | ![My Bookings](docs/screenshots/my-bookings.png) |
| Admin | ![Admin](docs/screenshots/admin.png) |
| Phone width | <img src="docs/screenshots/mobile.png" width="300" alt="Phone view"> |

## My AI Usage

### Tools used
- Claude (Anthropic), including its design canvas for the screen preview.

### How I used it
- **Planning:** Claude listed the requirements and the gaps in the brief, and suggested how to handle them.
- **Design:** Claude drew a preview of the screens. I asked for changes: a side filter panel, a search panel that opens on click, pictures on events, side-by-side Login and Register tabs, and mandatory fields on the admin form.
- **Implementation:** Claude wrote the tests, the backend and frontend code, the commit messages and this README. It wrote each feature's tests first and ran them failing before writing the code.
- **Verification:** Claude ran the test suites and drove the running app in a browser.

Every commit where AI was used names it as co-author.

### Reflection
_To be written by me: what AI sped up, what I had to change, how I checked its work, and what I would do differently._
