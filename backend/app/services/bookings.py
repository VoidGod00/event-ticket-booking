"""Booking rules."""
from sqlalchemy.orm import Session

from app.errors import Conflict
from app.models import Booking, User
from app.services.events import get_event


def book(db: Session, user: User, event_id: int, tickets: int) -> Booking:
    """Book tickets while holding a lock on the event, so seats cannot be oversold."""
    event = get_event(db, event_id, lock=True)
    if event.has_started():
        raise Conflict("This event has already started and cannot be booked")
    if tickets > event.seats_available:
        raise Conflict(f"Only {event.seats_available} seats are available")
    event.seats_available -= tickets
    booking = Booking(user_id=user.id, event=event, tickets=tickets,
                      total_price=event.price * tickets)
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
