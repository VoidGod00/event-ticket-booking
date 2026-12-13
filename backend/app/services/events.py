"""Event management rules."""
from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import Conflict, NotFound
from app.models import Booking, Event
from app.schemas import MAX_SEATS, EventIn, EventSearch


def upcoming_query():
    """Base query for events that exist and have not started."""
    return (select(Event)
            .where(Event.deleted_at.is_(None), Event.starts_at > datetime.now(timezone.utc))
            .order_by(Event.starts_at, Event.id))


def list_upcoming(db: Session):
    return db.scalars(upcoming_query()).all()


def search(db: Session, filters: EventSearch):
    """Search upcoming events."""
    conditions = []
    if filters.name:
        conditions.append(Event.name.icontains(filters.name, autoescape=True))
    if filters.venue:
        conditions.append(Event.venue.icontains(filters.venue, autoescape=True))
    if filters.category:
        conditions.append(Event.category == filters.category)
    if filters.date_from:
        conditions.append(Event.starts_at >= filters.date_from)
    if filters.date_to:
        conditions.append(Event.starts_at <= filters.date_to)
    if filters.min_price is not None:
        conditions.append(Event.price >= filters.min_price)
    if filters.max_price is not None:
        conditions.append(Event.price <= filters.max_price)
    return db.scalars(upcoming_query().where(*conditions)).all()


def get_event(db: Session, event_id: int, *, lock: bool = False) -> Event:
    """Fetch a live event; `lock` holds the row until the transaction ends."""
    query = select(Event).where(Event.id == event_id, Event.deleted_at.is_(None))
    event = db.scalar(query.with_for_update() if lock else query)
    if event is None:
        raise NotFound("Event not found")
    return event


def _save(db: Session, event: Event, code: str) -> Event:
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise Conflict(f"Event code '{code}' already exists") from error
    return event


def create_event(db: Session, data: EventIn) -> Event:
    event = Event(**data.model_dump())
    db.add(event)
    return _save(db, event, data.code)


def update_event(db: Session, event_id: int, data: EventIn) -> Event:
    event = get_event(db, event_id, lock=True)
    for field, value in data.model_dump().items():
        setattr(event, field, value)
    return _save(db, event, data.code)


def delete_event(db: Session, event_id: int) -> None:
    """Hide the event. Bookings are kept; future ones are marked cancelled."""
    event = get_event(db, event_id, lock=True)
    event.deleted_at = datetime.now(timezone.utc)
    if not event.has_started():
        db.execute(update(Booking).where(Booking.event_id == event.id).values(status="cancelled"))
    db.commit()


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    event = get_event(db, event_id, lock=True)
    if event.seats_available + seats > MAX_SEATS:
        raise Conflict(f"An event cannot have more than {MAX_SEATS} seats")
    event.seats_available += seats
    db.commit()
    return event
