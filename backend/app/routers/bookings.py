from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import schemas
from app.database import get_db
from app.deps import current_user
from app.models import User
from app.services import bookings

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.get("/me", response_model=list[schemas.BookingOut])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return bookings.list_for_user(db, user)


@router.post("/{booking_id}/cancel", response_model=schemas.BookingOut)
def cancel(booking_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return bookings.cancel(db, user, booking_id)
