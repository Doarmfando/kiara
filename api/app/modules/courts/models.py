"""Tabla courts (MD-20 a MD-23, ADR-15, ADR-16)."""

from datetime import time
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, Numeric, SmallInteger, Text, Time, text, true
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, IdMixin, TimestampMixin


class Court(IdMixin, TimestampMixin, Base):
    __tablename__ = "courts"
    __table_args__ = (
        CheckConstraint("hourly_rate >= 0", name="hourly_rate_non_negative"),
        CheckConstraint("slot_minutes > 0", name="slot_minutes_positive"),
        CheckConstraint(
            "min_duration_minutes > 0 AND default_duration_minutes >= min_duration_minutes",
            name="durations",
        ),
    )

    name: Mapped[str] = mapped_column(Text, unique=True)
    # Solo para proponer el monto en el formulario; el precio real lo escribe el usuario.
    hourly_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2), server_default=text("40.00"))
    slot_minutes: Mapped[int] = mapped_column(SmallInteger, server_default=text("30"))
    min_duration_minutes: Mapped[int] = mapped_column(SmallInteger, server_default=text("30"))
    default_duration_minutes: Mapped[int] = mapped_column(SmallInteger, server_default=text("60"))
    # Jornada que muestran las vistas del dia; si day_view_end <= day_view_start, termina al dia
    # siguiente. No restringe cuando se puede reservar.
    day_view_start: Mapped[time] = mapped_column(Time, server_default=text("'15:00'"))
    day_view_end: Mapped[time] = mapped_column(Time, server_default=text("'02:00'"))
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=true())
