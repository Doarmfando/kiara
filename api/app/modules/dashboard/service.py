"""Inicio: el dia de hoy completo, sus tramos libres y sus totales (SPEC-06, DA-11, ADR-18).

El dia va de 00:00 a 00:00 en Lima. Cuentan las reservas que empiezan ese dia. Nunca acepta fecha
ni devuelve acumulados de otros dias: es igual para todos los roles.
"""

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.timezone import day_bounds, to_local
from app.modules.courts.service import get_active_court
from app.modules.dashboard.schemas import DashboardOut, FreeSlotOut, TotalsOut
from app.modules.reservations.availability import get_availability
from app.modules.reservations.models import Payment
from app.modules.reservations.service import ZERO, active_reservations_between, to_out


def _free_ranges(db: Session, court_id: int, day: date, now: datetime) -> list[FreeSlotOut]:
    """Bloques libres que aun no terminaron, unidos en tramos seguidos (SPEC-13)."""
    ranges: list[FreeSlotOut] = []
    for slot in get_availability(db, court_id, day, now).slots:
        if not slot.is_free or slot.is_past:
            continue
        if ranges and ranges[-1].end_time == slot.start_time:
            ranges[-1].end_time = slot.end_time
        else:
            ranges.append(
                FreeSlotOut(date=slot.date, start_time=slot.start_time, end_time=slot.end_time)
            )
    return ranges


def today(db: Session, court_id: int | None, now: datetime) -> DashboardOut:
    court = get_active_court(db, court_id)
    day = to_local(now).date()
    day_start, day_end = day_bounds(day)

    rows = [
        (r, paid)
        for r, paid in active_reservations_between(db, court.id, day_start, day_end)
        if r.starts_at >= day_start
    ]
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

    return DashboardOut(
        date=day,
        now=to_local(now),
        reservations=reservations,
        free_slots=_free_ranges(db, court.id, day, now),
        totals=TotalsOut(
            count=len(reservations),
            price_total=sum((r.price for r, _ in rows), ZERO),
            paid_yape=Decimal(paid_by_method.get("yape", ZERO)),
            paid_cash=Decimal(paid_by_method.get("cash", ZERO)),
            balance_total=sum((max(r.price - paid, ZERO) for r, paid in rows), ZERO),
        ),
    )
