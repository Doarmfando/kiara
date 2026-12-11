"""Tipos comunes del contrato: montos, horas, texto y paginacion (api.md, API-06)."""

from dataclasses import dataclass
from datetime import time
from decimal import Decimal
from math import ceil
from typing import Annotated

from fastapi import Depends, Query
from pydantic import BaseModel, BeforeValidator, Field, PlainSerializer

# Montos: entran como cadena o numero con hasta dos decimales y salen como "80.00" (BE-02).
Money = Annotated[Decimal, PlainSerializer(lambda v: f"{v:.2f}", return_type=str)]
MoneyIn = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]
PositiveMoneyIn = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]

# Horas: salen como "HH:MM".
ClockTime = Annotated[time, PlainSerializer(lambda v: v.strftime("%H:%M"), return_type=str)]


def _blank_to_none(value: object) -> object:
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return value


# Texto libre opcional: sin espacios al borde; vacio equivale a null.
OptionalText = Annotated[
    Annotated[str, Field(max_length=500)] | None, BeforeValidator(_blank_to_none)
]


def _strip(value: object) -> object:
    return value.strip() if isinstance(value, str) else value


Reason = Annotated[str, BeforeValidator(_strip), Field(min_length=3, max_length=200)]


@dataclass(frozen=True)
class PageParams:
    page: int
    page_size: int

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size


def _page_params(
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PageParams:
    return PageParams(page=page, page_size=page_size)


Pagination = Annotated[PageParams, Depends(_page_params)]


class Page[T](BaseModel):
    items: list[T]
    page: int
    page_size: int
    total: int
    total_pages: int

    @classmethod
    def build(cls, items: list[T], params: PageParams, total: int) -> "Page[T]":
        return cls(
            items=items,
            page=params.page,
            page_size=params.page_size,
            total=total,
            total_pages=ceil(total / params.page_size) if total else 0,
        )
