from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import schemas
from app.database import get_db
from app.deps import admin_user, current_user
from app.models import User
from app.services import bookings, events

router = APIRouter(prefix="/api/events", tags=["events"], dependencies=[Depends(current_user)])
ADMIN = [Depends(admin_user)]


@router.get("", response_model=list[schemas.EventOut])
def list_events(db: Session = Depends(get_db)):
    return events.list_upcoming(db)


@router.get("/search", response_model=list[schemas.EventOut])
def search_events(filters: Annotated[schemas.EventSearch, Query()], db: Session = Depends(get_db)):
    return events.search(db, filters)


@router.post("", status_code=201, response_model=schemas.EventOut, dependencies=ADMIN)
def create(data: schemas.EventIn, db: Session = Depends(get_db)):
    return events.create_event(db, data)


@router.put("/{event_id}", response_model=schemas.EventOut, dependencies=ADMIN)
def update(event_id: int, data: schemas.EventIn, db: Session = Depends(get_db)):
    return events.update_event(db, event_id, data)


@router.delete("/{event_id}", status_code=204, dependencies=ADMIN)
def delete(event_id: int, db: Session = Depends(get_db)):
    events.delete_event(db, event_id)


@router.post("/{event_id}/book", status_code=201, response_model=schemas.BookingOut)
def book(event_id: int, data: schemas.BookingIn, db: Session = Depends(get_db),
         user: User = Depends(current_user)):
    return bookings.book(db, user, event_id, data.tickets)


@router.post("/{event_id}/add-seats", response_model=schemas.EventOut, dependencies=ADMIN)
def add_seats(event_id: int, data: schemas.SeatsIn, db: Session = Depends(get_db)):
    return events.add_seats(db, event_id, data.seats)
