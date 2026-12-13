"""Event management rules."""
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import Conflict, NotFound
from app.models import Event
from app.schemas import EventIn


def upcoming_query():
    """Base query for events that exist and have not started."""
    return (select(Event)
            .where(Event.deleted_at.is_(None), Event.starts_at > datetime.now(timezone.utc))
            .order_by(Event.starts_at, Event.id))


def list_upcoming(db: Session):
    return db.scalars(upcoming_query()).all()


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
    get_event(db, event_id, lock=True).deleted_at = datetime.now(timezone.utc)
    db.commit()
