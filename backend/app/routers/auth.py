from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import schemas
from app.database import get_db
from app.security import create_token
from app.services import auth

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", status_code=201, response_model=schemas.UserOut)
def register(data: schemas.Registration, db: Session = Depends(get_db)):
    return auth.register(db, data)


@router.post("/login", response_model=schemas.Token)
def login(data: schemas.Credentials, db: Session = Depends(get_db)):
    user = auth.authenticate(db, data)
    return schemas.Token(access_token=create_token(user.id), user=user)
