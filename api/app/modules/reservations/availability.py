"""Disponibilidad de una fecha: bloques de la jornada y reservas del dia (SPEC-04, ADR-16)."""

from datetime import date, datetime, time, timedelta

from sqlalchemy.orm import Session

from app.core.timezone import local_datetime, to_local
from app.modules.courts.service import get_active_court, journey_bounds
from app.modules.reservations.schemas import (
    AvailabilityOut,
    DayReservationOut,
    SlotOut,
    SlotReservation,
)
from app.modules.reservations.service import (
    MAX_DURATION_MINUTES,
    active_reservations_between,
    payment_status,
)


def _minutes(delta: timedelta) -> int:
    return int(delta.total_seconds() // 60)


def get_availability(
    db: Session, court_id: int | None, day: date, now: datetime
) -> AvailabilityOut:
    court = get_active_court(db, court_id)
    journey_start, journey_end = journey_bounds(court, day)
    day_start = local_datetime(day, time())
    day_end = local_datetime(day + timedelta(days=1), time())
    window_start = min(journey_start, day_start)
    window_end = max(journey_end, day_end)

    # Se mira mas alla del final para saber cuanto tiempo libre queda en los ultimos bloques.
    lookahead = timedelta(minutes=MAX_DURATION_MINUTES)
    rows = active_reservations_between(db, court.id, window_start, window_end + lookahead)

    step = timedelta(minutes=court.slot_minutes)
    slots: list[SlotOut] = []
    start = journey_start
    while start < journey_end:
        end = start + step
        busy = next(((r, p) for r, p in rows if r.starts_at < end and r.ends_at > start), None)
        if busy is None:
            next_start = next((r.starts_at for r, _ in rows if r.starts_at >= start), None)
            free = MAX_DURATION_MINUTES
            if next_start is not None:
                free = min(_minutes(next_start - start), MAX_DURATION_MINUTES)
            reservation = None
        else:
            free = 0
            r, paid = busy
            reservation = SlotReservation(
                id=r.id,
                customer_name=r.customer.full_name,
                payment_status=payment_status(r.price, paid),
            )
        local_start, local_end = to_local(start), to_local(end)
        slots.append(
            SlotOut(
                date=local_start.date(),
                start_time=local_start.time(),
                end_time=local_end.time(),
                is_free=busy is None,
                is_past=end <= now,
                max_free_minutes=free,
                reservation=reservation,
            )
        )
        start = end

    reservations = [
        DayReservationOut(
            id=r.id,
            customer_name=r.customer.full_name,
            payment_status=payment_status(r.price, paid),
            start_time=to_local(r.starts_at).time(),
            end_time=to_local(r.ends_at).time(),
            starts_at=to_local(r.starts_at),
            ends_at=to_local(r.ends_at),
        )
        for r, paid in rows
        if r.starts_at < window_end and r.ends_at > window_start
    ]
    return AvailabilityOut(
        date=day,
        court_id=court.id,
        slot_minutes=court.slot_minutes,
        default_duration_minutes=court.default_duration_minutes,
        hourly_rate=court.hourly_rate,
        day_view_start=court.day_view_start,
        day_view_end=court.day_view_end,
        slots=slots,
        reservations=reservations,
    )
