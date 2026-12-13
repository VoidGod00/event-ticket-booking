"""Registration and login rules."""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import Conflict, Unauthorized
from app.models import User
from app.schemas import Credentials, Registration
from app.security import hash_password, verify_password


def register(db: Session, data: Registration) -> User:
    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise Conflict("This email is already registered") from error
    return user


def authenticate(db: Session, data: Credentials) -> User:
    user = db.scalar(select(User).where(User.email == data.email))
    if user is None or not verify_password(data.password, user.password_hash):
        raise Unauthorized("Wrong email or password")
    return user
