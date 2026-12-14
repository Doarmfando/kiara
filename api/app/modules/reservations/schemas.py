"""Contrato de reservas, pagos y disponibilidad (SPEC-04, SPEC-05, api.md)."""

import datetime as dt
from typing import Literal

from pydantic import BaseModel, model_validator

from app.core.schemas import ClockTime, Money, MoneyIn, OptionalText, PositiveMoneyIn, Reason
from app.modules.customers.schemas import CustomerCreate

PaymentMethod = Literal["yape", "cash"]
PaymentStatus = Literal["pending", "partial", "paid"]
ReservationStatus = Literal["active", "cancelled"]


class PaymentIn(BaseModel):
    amount: PositiveMoneyIn
    method: PaymentMethod
    # Sin zona se toma como hora de Lima. Por defecto, ahora.
    paid_at: dt.datetime | None = None


class ReservationCreate(BaseModel):
    court_id: int | None = None
    customer_id: int | None = None
    new_customer: CustomerCreate | None = None
    date: dt.date
    start_time: dt.time
    duration_minutes: int
    price: MoneyIn
    notes: OptionalText = None
    initial_payment: PaymentIn | None = None

    @model_validator(mode="after")
    def _one_customer(self) -> "ReservationCreate":
        if (self.customer_id is None) == (self.new_customer is None):
            raise ValueError("Indica un cliente existente o uno nuevo, no ambos.")
        return self


class ReservationUpdate(BaseModel):
    customer_id: int | None = None
    date: dt.date | None = None
    start_time: dt.time | None = None
    duration_minutes: int | None = None
    price: MoneyIn | None = None
    notes: OptionalText = None


class CancelIn(BaseModel):
    reason: Reason


class VoidIn(BaseModel):
    reason: Reason


class CourtRef(BaseModel):
    id: int
    name: str


class CustomerRef(BaseModel):
    id: int
    full_name: str
    phone: str


class UserRef(BaseModel):
    id: int
    full_name: str


class PaymentOut(BaseModel):
    id: int
    amount: Money
    method: PaymentMethod
    paid_at: dt.datetime
    created_by: UserRef
    is_voided: bool
    voided_at: dt.datetime | None
    void_reason: str | None


class ReservationOut(BaseModel):
    id: int
    court: CourtRef
    customer: CustomerRef
    date: dt.date
    start_time: ClockTime
    end_time: ClockTime
    duration_minutes: int
    starts_at: dt.datetime
    ends_at: dt.datetime
    price: Money
    paid_amount: Money
    balance: Money
    payment_status: PaymentStatus
    status: ReservationStatus
    is_finished: bool
    notes: str | None
    cancel_reason: str | None
    created_by: UserRef
    created_at: dt.datetime


class ReservationDetailOut(ReservationOut):
    payments: list[PaymentOut]


class SlotReservation(BaseModel):
    id: int
    customer_name: str
    payment_status: PaymentStatus


class SlotOut(BaseModel):
    date: dt.date
    start_time: ClockTime
    end_time: ClockTime
    is_free: bool
    is_past: bool
    max_free_minutes: int
    reservation: SlotReservation | None


class DayReservationOut(BaseModel):
    id: int
    customer_name: str
    payment_status: PaymentStatus
    start_time: ClockTime
    end_time: ClockTime
    starts_at: dt.datetime
    ends_at: dt.datetime


class AvailabilityOut(BaseModel):
    date: dt.date
    court_id: int
    slot_minutes: int
    default_duration_minutes: int
    hourly_rate: Money
    slots: list[SlotOut]
    # Reservas que cruzan con el dia o con las 24 horas siguientes (para revisar cruces de una
    # reserva que pasa la medianoche).
    reservations: list[DayReservationOut]
