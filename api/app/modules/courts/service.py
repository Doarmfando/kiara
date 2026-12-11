"""Canchas y jornada (SPEC-03, ADR-16, BE-28). Las canchas solo se leen; se crean por migracion."""

from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.timezone import local_datetime, to_local
from app.modules.courts.models import Court


def list_active_courts(db: Session) -> list[Court]:
    return list(db.scalars(select(Court).where(Court.is_active).order_by(Court.id)))


def get_active_court(db: Session, court_id: int | None) -> Court:
    """La cancha pedida, o la primera activa si no se indica (hoy hay una sola)."""
    query = select(Court).where(Court.is_active)
    if court_id is not None:
        query = query.where(Court.id == court_id)
    court = db.scalars(query.order_by(Court.id).limit(1)).first()
    if court is None:
        raise AppError(404, "NOT_FOUND", "La cancha no existe.")
    return court


def journey_bounds(court: Court, day: date) -> tuple[datetime, datetime]:
    """Jornada de una fecha: de day_view_start de ese dia a day_view_end (del dia siguiente si
    day_view_end no es posterior a day_view_start)."""
    start = local_datetime(day, court.day_view_start)
    end_day = day if court.day_view_end > court.day_view_start else day + timedelta(days=1)
    return start, local_datetime(end_day, court.day_view_end)


def current_journey_date(court: Court, now: datetime) -> date:
    """Fecha de la jornada en curso: de madrugada, antes de day_view_end, sigue la de ayer."""
    local = to_local(now)
    crosses_midnight = court.day_view_end <= court.day_view_start
    if crosses_midnight and local.time() < court.day_view_end:
        return local.date() - timedelta(days=1)
    return local.date()
