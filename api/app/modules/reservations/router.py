"""Rutas de reservas, pagos y disponibilidad (SPEC-04, SPEC-05). Rutas delgadas (API-01)."""

import datetime as dt
from typing import Annotated, Literal

from fastapi import APIRouter, Query
from fastapi import status as http_status

from app.core.db import unit_of_work
from app.core.deps import CurrentUser, DbSession
from app.core.schemas import Page, Pagination
from app.core.timezone import Now
from app.modules.reservations import service
from app.modules.reservations.availability import get_availability
from app.modules.reservations.schemas import (
    AvailabilityOut,
    CancelIn,
    PaymentIn,
    PaymentStatus,
    ReservationCreate,
    ReservationDetailOut,
    ReservationOut,
    ReservationUpdate,
    VoidIn,
)

router = APIRouter(prefix="/api", tags=["reservations"])


@router.get("/availability", response_model=AvailabilityOut)
def availability(
    db: DbSession,
    _: CurrentUser,
    now: Now,
    date: dt.date,
    court_id: int | None = None,
) -> AvailabilityOut:
    return get_availability(db, court_id, date, now)


@router.get("/reservations", response_model=Page[ReservationOut])
def list_reservations(
    db: DbSession,
    user: CurrentUser,
    now: Now,
    pagination: Pagination,
    date_from: dt.date | None = None,
    date_to: dt.date | None = None,
    all_dates: bool = False,
    status: Literal["active", "cancelled", "all"] = "active",
    payment_status: PaymentStatus | None = None,
    q: Annotated[str | None, Query(max_length=80)] = None,
    court_id: int | None = None,
) -> Page[ReservationOut]:
    filters = service.ReservationFilters(
        date_from=date_from,
        date_to=date_to,
        all_dates=all_dates,
        status=status,
        payment_status=payment_status,
        q=q,
        court_id=court_id,
    )
    items, total = service.list_reservations(db, user, filters, pagination, now)
    return Page[ReservationOut].build(items, pagination, total)


@router.post(
    "/reservations", response_model=ReservationDetailOut, status_code=http_status.HTTP_201_CREATED
)
def create_reservation(
    body: ReservationCreate, db: DbSession, user: CurrentUser, now: Now
) -> ReservationDetailOut:
    with unit_of_work(db):
        reservation = service.create_reservation(db, user, body, now)
    return service.to_detail_out(service.get_reservation(db, reservation.id), now)


@router.get("/reservations/{reservation_id}", response_model=ReservationDetailOut)
def get_reservation(
    reservation_id: int, db: DbSession, _: CurrentUser, now: Now
) -> ReservationDetailOut:
    return service.to_detail_out(service.get_reservation(db, reservation_id), now)


@router.patch("/reservations/{reservation_id}", response_model=ReservationDetailOut)
def update_reservation(
    reservation_id: int, body: ReservationUpdate, db: DbSession, user: CurrentUser, now: Now
) -> ReservationDetailOut:
    with unit_of_work(db):
        service.update_reservation(db, user, reservation_id, body)
    return service.to_detail_out(service.get_reservation(db, reservation_id), now)


@router.post("/reservations/{reservation_id}/cancel", response_model=ReservationDetailOut)
def cancel_reservation(
    reservation_id: int, body: CancelIn, db: DbSession, user: CurrentUser, now: Now
) -> ReservationDetailOut:
    with unit_of_work(db):
        service.cancel_reservation(db, user, reservation_id, body.reason, now)
    return service.to_detail_out(service.get_reservation(db, reservation_id), now)


@router.post(
    "/reservations/{reservation_id}/payments",
    response_model=ReservationDetailOut,
    status_code=http_status.HTTP_201_CREATED,
)
def add_payment(
    reservation_id: int, body: PaymentIn, db: DbSession, user: CurrentUser, now: Now
) -> ReservationDetailOut:
    with unit_of_work(db):
        service.add_payment(db, user, reservation_id, body, now)
    return service.to_detail_out(service.get_reservation(db, reservation_id), now)


@router.post("/payments/{payment_id}/void", response_model=ReservationDetailOut)
def void_payment(
    payment_id: int, body: VoidIn, db: DbSession, user: CurrentUser, now: Now
) -> ReservationDetailOut:
    with unit_of_work(db):
        reservation_id = service.void_payment(db, user, payment_id, body.reason, now)
    return service.to_detail_out(service.get_reservation(db, reservation_id), now)
