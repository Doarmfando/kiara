"""Reporte Excel plano de reservas para el contador (SPEC-07, ADR-10, RQ-14).

Sin colores, negritas, bordes, formulas, filtros ni totales. Fechas sin zona al escribir (B-28).
"""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, time, timedelta
from decimal import Decimal
from io import BytesIO
from typing import Any

from openpyxl import Workbook
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import AppError
from app.core.timezone import local_datetime, to_local
from app.modules.reservations.models import Payment, Reservation
from app.modules.reservations.service import ZERO, payment_status


@dataclass(frozen=True)
class Row:
    reservation: Reservation
    paid_yape: Decimal
    paid_cash: Decimal

    @property
    def paid(self) -> Decimal:
        return self.paid_yape + self.paid_cash


@dataclass(frozen=True)
class Column:
    key: str
    label: str
    default: bool
    value: Callable[[Row], Any]
    number_format: str | None = None


def _duration(row: Row) -> str:
    minutes = int((row.reservation.ends_at - row.reservation.starts_at).total_seconds() // 60)
    hours, rest = divmod(minutes, 60)
    parts = ([f"{hours} h"] if hours else []) + ([f"{rest} min"] if rest else [])
    return " ".join(parts)


def _method(row: Row) -> str:
    if row.paid_yape and row.paid_cash:
        return "Yape y efectivo"
    if row.paid_yape:
        return "Yape"
    return "Efectivo" if row.paid_cash else ""


PAYMENT_STATUS_LABELS = {"pending": "Pendiente", "partial": "Adelanto", "paid": "Pagado"}
STATUS_LABELS = {"active": "Reservada", "cancelled": "Anulada"}
MONEY = "0.00"

COLUMNS: list[Column] = [
    Column("date", "Fecha", True, lambda r: to_local(r.reservation.starts_at).date(), "dd/mm/yyyy"),
    Column(
        "start_time", "Hora inicio", True, lambda r: f"{to_local(r.reservation.starts_at):%H:%M}"
    ),
    Column("end_time", "Hora fin", True, lambda r: f"{to_local(r.reservation.ends_at):%H:%M}"),
    Column("duration", "Duración", True, _duration),
    Column("customer", "Cliente", True, lambda r: r.reservation.customer.full_name),
    Column("phone", "Teléfono", True, lambda r: r.reservation.customer.phone, "@"),
    Column("price", "Monto", True, lambda r: r.reservation.price, MONEY),
    Column("paid", "Pagado", True, lambda r: r.paid, MONEY),
    Column("balance", "Saldo", True, lambda r: max(r.reservation.price - r.paid, ZERO), MONEY),
    Column("method", "Método de pago", True, _method),
    Column(
        "payment_status",
        "Estado de pago",
        True,
        lambda r: PAYMENT_STATUS_LABELS[payment_status(r.reservation.price, r.paid)],
    ),
    Column("paid_yape", "Pagado Yape", False, lambda r: r.paid_yape, MONEY),
    Column("paid_cash", "Pagado efectivo", False, lambda r: r.paid_cash, MONEY),
    Column("notes", "Notas", False, lambda r: r.reservation.notes or ""),
    Column("status", "Estado", False, lambda r: STATUS_LABELS[r.reservation.status]),
    Column(
        "cancel_reason", "Motivo de anulación", False, lambda r: r.reservation.cancel_reason or ""
    ),
    Column("created_by", "Registrado por", False, lambda r: r.reservation.creator.full_name),
]
COLUMNS_BY_KEY = {c.key: c for c in COLUMNS}


def parse_columns(raw: str | None) -> list[Column]:
    if raw is None:
        return [c for c in COLUMNS if c.default]
    keys = [k.strip() for k in raw.split(",") if k.strip()]
    unknown = [k for k in keys if k not in COLUMNS_BY_KEY]
    if not keys or unknown:
        raise AppError(400, "INVALID_COLUMNS", "Elige columnas válidas.", {"unknown": unknown})
    return [COLUMNS_BY_KEY[k] for k in dict.fromkeys(keys)]


def _rows(
    db: Session, date_from: date | None, date_to: date | None, include_cancelled: bool
) -> list[Row]:
    yape = func.coalesce(func.sum(Payment.amount).filter(Payment.method == "yape"), 0)
    cash = func.coalesce(func.sum(Payment.amount).filter(Payment.method == "cash"), 0)
    paid_sq = (
        select(Payment.reservation_id, yape.label("yape"), cash.label("cash"))
        .where(Payment.voided_at.is_(None))
        .group_by(Payment.reservation_id)
        .subquery()
    )
    query = (
        select(
            Reservation,
            func.coalesce(paid_sq.c.yape, 0),
            func.coalesce(paid_sq.c.cash, 0),
        )
        .outerjoin(paid_sq, paid_sq.c.reservation_id == Reservation.id)
        .options(joinedload(Reservation.customer), joinedload(Reservation.creator))
        .order_by(Reservation.starts_at, Reservation.id)
    )
    if date_from is not None:
        query = query.where(Reservation.starts_at >= local_datetime(date_from, time()))
    if date_to is not None:
        query = query.where(
            Reservation.starts_at < local_datetime(date_to + timedelta(days=1), time())
        )
    if not include_cancelled:
        query = query.where(Reservation.status == "active")
    return [Row(r, Decimal(y), Decimal(c)) for r, y, c in db.execute(query).all()]


def build_report(
    db: Session,
    date_from: date | None,
    date_to: date | None,
    include_cancelled: bool,
    columns: list[Column],
) -> bytes:
    if date_from and date_to and date_from > date_to:
        raise AppError(
            400, "INVALID_DATE_RANGE", "La fecha inicial no puede ser posterior a la final."
        )
    workbook = Workbook()
    sheet = workbook.active
    assert sheet is not None
    sheet.title = "Reservas"
    sheet.append([c.label for c in columns])
    widths = [len(c.label) for c in columns]

    for row_index, row in enumerate(_rows(db, date_from, date_to, include_cancelled), start=2):
        for col_index, column in enumerate(columns, start=1):
            value = column.value(row)
            cell = sheet.cell(row=row_index, column=col_index, value=value)
            if column.number_format:
                cell.number_format = column.number_format
            shown = value.strftime("%d/%m/%Y") if isinstance(value, date) else str(value)
            widths[col_index - 1] = max(widths[col_index - 1], len(shown))

    for col_index, width in enumerate(widths, start=1):
        letter = sheet.cell(row=1, column=col_index).column_letter
        sheet.column_dimensions[letter].width = min(width + 2, 60)

    buffer = BytesIO()
    workbook.save(buffer)
    return buffer.getvalue()


def file_name(date_from: date | None, date_to: date | None) -> str:
    if date_from is None and date_to is None:
        return "reservas_todo.xlsx"
    start = date_from.isoformat() if date_from else "inicio"
    end = date_to.isoformat() if date_to else "fin"
    return f"reservas_{start}_{end}.xlsx"
