"""Promote a registered user to admin: python -m app.make_admin you@example.com"""
import sys

from sqlalchemy import update

from app.database import SessionLocal
from app.models import User


def make_admin(email: str) -> bool:
    with SessionLocal() as db:
        result = db.execute(update(User).where(User.email == email.lower()).values(is_admin=True))
        db.commit()
        return result.rowcount == 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python -m app.make_admin you@example.com")
    if not make_admin(sys.argv[1]):
        sys.exit("No user with that email. Register first.")
    print("Done. Log in again to see the admin pages.")
