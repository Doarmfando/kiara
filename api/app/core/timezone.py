"""Hora del negocio (America/Lima). Unico lugar donde se pide la hora actual (BE-03, B-25).

Las rutas reciben `Now` por dependencia; las pruebas la sobrescriben para fijar la hora (P-24).
"""

from datetime import UTC, date, datetime, time, timedelta
from functools import cache
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import Depends

from app.core.config import get_settings


@cache
def business_tz() -> ZoneInfo:
    return ZoneInfo(get_settings().business_timezone)


def now_local() -> datetime:
    return datetime.now(UTC).astimezone(business_tz())


def to_local(value: datetime) -> datetime:
    return value.astimezone(business_tz())


def local_datetime(day: date, at: time) -> datetime:
    """Fecha y hora de pared en Lima, con zona."""
    return datetime.combine(day, at, tzinfo=business_tz())


def day_bounds(day: date) -> tuple[datetime, datetime]:
    """El dia completo en Lima: de las 00:00 a las 00:00 del dia siguiente (ADR-18)."""
    return local_datetime(day, time()), local_datetime(day + timedelta(days=1), time())


def get_now() -> datetime:
    return now_local()


Now = Annotated[datetime, Depends(get_now)]
