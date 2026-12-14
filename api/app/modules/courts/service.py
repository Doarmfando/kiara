"""Canchas (SPEC-03). Las canchas solo se leen; se crean por migracion."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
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
