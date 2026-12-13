"""Application entry point: wires routers and error handling together."""
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app import models  # noqa: F401  (registers the tables)
from app.database import Base, engine
from app.errors import AppError
from app.routers import auth, bookings, events


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="Event Ticket Booking API", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.exception_handler(AppError)
def handle_app_error(_: Request, error: AppError):
    return JSONResponse({"detail": error.message}, status_code=error.status_code)


@app.exception_handler(RequestValidationError)
def handle_invalid_request(_: Request, error: RequestValidationError):
    """Turn validation errors into one readable sentence."""
    problems = [f"{'.'.join(str(p) for p in e['loc'][1:]) or 'request'}: {e['msg']}"
                for e in error.errors()]
    return JSONResponse({"detail": "; ".join(problems)}, status_code=422)
