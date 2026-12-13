"""Request and response shapes."""
from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated

from pydantic import (AwareDatetime, BaseModel, ConfigDict, EmailStr, Field, StrictInt,
                      StringConstraints, field_validator, model_validator)

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class Credentials(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def lower_email(cls, value: str) -> str:
        return value.lower()


class Registration(Credentials):
    name: Text
    password: str = Field(min_length=8)

    @field_validator("password")
    @classmethod
    def fits_bcrypt(cls, value: str) -> str:
        if len(value.encode()) > 72:
            raise ValueError("must be at most 72 bytes")
        return value


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    is_admin: bool


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class Category(StrEnum):
    CONCERT = "concert"
    CONFERENCE = "conference"
    SPORTS = "sports"
    THEATRE = "theatre"


MAX_SEATS = 1_000_000


class EventIn(BaseModel):
    """Every field is mandatory."""

    code: Text
    name: Text
    venue: Text
    category: Category
    starts_at: AwareDatetime
    price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    seats_available: StrictInt = Field(ge=0, le=MAX_SEATS)


class EventOut(EventIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


class EventSearch(BaseModel):
    """Optional filters; only the ones supplied are applied."""

    name: str | None = None
    venue: str | None = None
    category: Category | None = None
    date_from: AwareDatetime | None = None
    date_to: AwareDatetime | None = None
    min_price: Decimal | None = Field(default=None, ge=0)
    max_price: Decimal | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def ranges_are_ordered(self):
        for low, high in (("date_from", "date_to"), ("min_price", "max_price")):
            start, end = getattr(self, low), getattr(self, high)
            if start is not None and end is not None and start > end:
                raise ValueError(f"{low} must not be greater than {high}")
        return self


class BookingIn(BaseModel):
    tickets: StrictInt = Field(ge=1)


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: str
    can_cancel: bool
    event: EventOut


class SeatsIn(BaseModel):
    seats: StrictInt = Field(ge=1, le=MAX_SEATS)
