"""Booking rules."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import Conflict, Forbidden, NotFound
from app.models import Booking, Event, User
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


def list_for_user(db: Session, user: User):
    query = (select(Booking).where(Booking.user_id == user.id)
             .order_by(Booking.booked_at.desc(), Booking.id.desc()))
    return db.scalars(query).all()


def cancel(db: Session, user: User, booking_id: int) -> Booking:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise NotFound("Booking not found")
    if booking.user_id != user.id:
        raise Forbidden("You can only cancel your own bookings")
    # Lock the event first (same order as booking), then re-read the booking.
    db.get(Event, booking.event_id, with_for_update=True, populate_existing=True)
    db.refresh(booking)
    if booking.status == "cancelled":
        raise Conflict("This booking is already cancelled")
    if booking.event.has_started():
        raise Conflict("The event has started, so this booking cannot be cancelled")
    booking.status = "cancelled"
    booking.event.seats_available += booking.tickets
    db.commit()
    return booking
