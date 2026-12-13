"""Request and response shapes."""
from decimal import Decimal
from enum import StrEnum
from typing import Annotated

from pydantic import (AwareDatetime, BaseModel, ConfigDict, EmailStr, Field, StrictInt,
                      StringConstraints, field_validator)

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


class EventIn(BaseModel):
    """Every field is mandatory."""

    code: Text
    name: Text
    venue: Text
    category: Category
    starts_at: AwareDatetime
    price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    seats_available: StrictInt = Field(ge=0, le=1_000_000)


class EventOut(EventIn):
    model_config = ConfigDict(from_attributes=True)

    id: int
