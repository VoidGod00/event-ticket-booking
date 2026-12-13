# Event Ticket Booking System

A full-stack app for browsing events and booking tickets, built as a TDD kata. Users register, search upcoming events, book tickets and cancel their bookings. Admins add, edit and delete events and add seats.

**Stack:** FastAPI, SQLAlchemy and PostgreSQL (backend); React, Tailwind CSS and Vite (frontend); pytest and Vitest (tests).

**live site link:** https://event-ticket-booking-1-4lja.onrender.com/login

**Stack:** admin credentials email: sahil@admin.com password: Sahil1234, for test purpose only

## Set up and run

Tech Stack Used are Python 3.11+, Node.js 22+ and PostgreSQL 14+.

### 1. Database
Run in `psql` as a PostgreSQL superuser:
```sql
CREATE USER tickets PASSWORD 'tickets';
CREATE DATABASE tickets OWNER tickets;
CREATE DATABASE tickets_test OWNER tickets;
```


### 2. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then set SECRET_KEY to a long random value
uvicorn app.main:app --reload
```
The API runs at http://localhost:8000, with interactive docs at `/docs`.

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
- ​Gemini, Used for brainstorming architecture, reviewing edge cases in booking and cancellation business rules, and drafting documentation structure.

### How I used it
- **Test & Edge-Case Brainstorming:**  Used AI to list boundary cases for TDD (such as booking 0 or negative tickets, exceeding remaining seats, booking past events, duplicate event codes, and cancelling an already cancelled or started event) before writing test assertions.
- **​Boilerplate & Refactoring:** Used AI to speed up repetitive setup code, DTO/validation scaffolding, and UI component structure, then manually reviewed, adjusted, and refactored logic to fit clean code and SOLID principles.
- **Debugging & Verification:**​ Used AI to troubleshoot test failures, query filters, and state updates while verifying behavior against the test suite.

### Reflection
Using AI accelerated initial coding and helped surface edge cases early during TDD, letting me spend more time on clear domain modeling, validation integrity, and clean modular code. At the same time, treating AI output as a draft rather than ground truth— by writing tests first, reading every line of generated code, and verifying edge cases manually— kept the codebase focused, maintainable, and reliable.
