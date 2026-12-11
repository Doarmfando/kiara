"""Inicio: la jornada en curso, sus tramos libres y sus totales (SPEC-06, DA-11, BE-28).

Nunca acepta fecha ni devuelve acumulados de otros dias: es igual para todos los roles.
"""

from datetime import datetime, time, timedelta
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.timezone import local_datetime, to_local
from app.modules.courts.service import current_journey_date, get_active_court, journey_bounds
from app.modules.dashboard.schemas import DashboardOut, FreeSlotOut, TotalsOut
from app.modules.reservations.availability import get_availability
from app.modules.reservations.models import Payment
from app.modules.reservations.service import ZERO, active_reservations_between, to_out


def today(db: Session, court_id: int | None, now: datetime) -> DashboardOut:
    court = get_active_court(db, court_id)
    day = current_journey_date(court, now)
    journey_start, journey_end = journey_bounds(court, day)
    window_start = min(journey_start, local_datetime(day, time()))
    window_end = max(journey_end, local_datetime(day + timedelta(days=1), time()))

    rows = active_reservations_between(db, court.id, window_start, window_end)
    reservations = [to_out(r, paid, now) for r, paid in rows]

    paid_by_method: dict[str, Decimal] = {}
    if rows:
        paid_by_method = dict(
            db.execute(
                select(Payment.method, func.sum(Payment.amount))
                .where(
                    Payment.reservation_id.in_([r.id for r, _ in rows]),
                    Payment.voided_at.is_(None),
                )
                .group_by(Payment.method)
            ).all()
        )

    # Bloques libres que aun no terminaron; cada uno es un enlace al formulario (SPEC-13).
    free_slots = [
        FreeSlotOut(date=slot.date, start_time=slot.start_time, end_time=slot.end_time)
        for slot in get_availability(db, court.id, day, now).slots
        if slot.is_free and not slot.is_past
    ]

    return DashboardOut(
        date=day,
        now=to_local(now),
        journey_start=journey_start,
        journey_end=journey_end,
        reservations=reservations,
        free_slots=free_slots,
        totals=TotalsOut(
            count=len(reservations),
            price_total=sum((r.price for r, _ in rows), ZERO),
            paid_yape=Decimal(paid_by_method.get("yape", ZERO)),
            paid_cash=Decimal(paid_by_method.get("cash", ZERO)),
            balance_total=sum((max(r.price - paid, ZERO) for r, paid in rows), ZERO),
        ),
    )
