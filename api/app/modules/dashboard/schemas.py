"""Contrato de Inicio (SPEC-06)."""

import datetime as dt

from pydantic import BaseModel

from app.core.schemas import ClockTime, Money
from app.modules.reservations.schemas import ReservationOut


class FreeSlotOut(BaseModel):
    """Tramo libre seguido; `end_time` "00:00" es la medianoche al final del dia."""

    date: dt.date
    start_time: ClockTime
    end_time: ClockTime


class TotalsOut(BaseModel):
    count: int
    price_total: Money
    paid_yape: Money
    paid_cash: Money
    balance_total: Money


class DashboardOut(BaseModel):
    date: dt.date
    now: dt.datetime
    reservations: list[ReservationOut]
    free_slots: list[FreeSlotOut]
    totals: TotalsOut
