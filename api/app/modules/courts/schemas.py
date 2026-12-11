"""Contrato de canchas (SPEC-03, SPEC-08)."""

from pydantic import BaseModel, ConfigDict

from app.core.schemas import ClockTime, Money


class CourtOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    hourly_rate: Money
    slot_minutes: int
    min_duration_minutes: int
    default_duration_minutes: int
    day_view_start: ClockTime
    day_view_end: ClockTime
