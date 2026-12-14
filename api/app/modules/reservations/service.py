"""Reglas de reservas y pagos (SPEC-04, SPEC-05; BE-20 a BE-23, BE-26, BE-27, BE-29).

Las funciones no confirman la transaccion: la ruta lo hace con `unit_of_work` (API-07).
"""

from dataclasses import dataclass, replace
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from sqlalchemy import ColumnElement, Select, and_, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, contains_eager, joinedload, selectinload

from app.core.db import EXCLUSION_VIOLATION, escape_like, sqlstate
from app.core.errors import AppError
from app.core.schemas import PageParams
from app.core.timezone import business_tz, local_datetime, to_local
from app.modules.courts.models import Court
from app.modules.courts.service import get_active_court
from app.modules.customers.models import Customer
from app.modules.customers.service import create_customer, get_customer
from app.modules.reservations.models import Payment, Reservation
from app.modules.reservations.schemas import (
    CourtRef,
    CustomerRef,
    PaymentIn,
    PaymentOut,
    ReservationCreate,
    ReservationDetailOut,
    ReservationOut,
    ReservationUpdate,
    UserRef,
)
from app.modules.users.models import User

# Tope de una reserva y de `max_free_minutes` en la disponibilidad.
MAX_DURATION_MINUTES = 24 * 60
ZERO = Decimal("0.00")
MANAGER_ROLES = ("superadmin", "admin")


# ---------- calculos (MD-60 a MD-62) ----------


def payment_status(price: Decimal, paid: Decimal) -> str:
    if paid >= price:
        return "paid"
    return "pending" if paid == 0 else "partial"


def paid_amounts():
    """Subconsulta reservation_id -> suma de pagos no anulados (API-09)."""
    return (
        select(Payment.reservation_id, func.sum(Payment.amount).label("paid"))
        .where(Payment.voided_at.is_(None))
        .group_by(Payment.reservation_id)
        .subquery()
    )


def _paid_of(db: Session, reservation_id: int) -> Decimal:
    total = db.scalar(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(
            Payment.reservation_id == reservation_id, Payment.voided_at.is_(None)
        )
    )
    return Decimal(total or 0)


# ---------- salida ----------


def _minutes(delta: timedelta) -> int:
    return int(delta.total_seconds() // 60)


def to_out(reservation: Reservation, paid: Decimal, now: datetime) -> ReservationOut:
    starts, ends = to_local(reservation.starts_at), to_local(reservation.ends_at)
    return ReservationOut(
        id=reservation.id,
        court=CourtRef(id=reservation.court.id, name=reservation.court.name),
        customer=CustomerRef(
            id=reservation.customer.id,
            full_name=reservation.customer.full_name,
            phone=reservation.customer.phone,
        ),
        date=starts.date(),
        start_time=starts.time(),
        end_time=ends.time(),
        duration_minutes=_minutes(ends - starts),
        starts_at=starts,
        ends_at=ends,
        price=reservation.price,
        paid_amount=paid,
        balance=max(reservation.price - paid, ZERO),
        payment_status=payment_status(reservation.price, paid),
        status=reservation.status,
        is_finished=reservation.status == "active" and reservation.ends_at <= now,
        notes=reservation.notes,
        cancel_reason=reservation.cancel_reason,
        created_by=UserRef(id=reservation.creator.id, full_name=reservation.creator.full_name),
        created_at=to_local(reservation.created_at),
    )


def to_detail_out(reservation: Reservation, now: datetime) -> ReservationDetailOut:
    paid = sum((p.amount for p in reservation.payments if p.voided_at is None), ZERO)
    payments = [
        PaymentOut(
            id=p.id,
            amount=p.amount,
            method=p.method,
            paid_at=to_local(p.paid_at),
            created_by=UserRef(id=p.creator.id, full_name=p.creator.full_name),
            is_voided=p.voided_at is not None,
            voided_at=to_local(p.voided_at) if p.voided_at else None,
            void_reason=p.void_reason,
        )
        for p in reservation.payments
    ]
    base = to_out(reservation, paid, now)
    return ReservationDetailOut(**base.model_dump(), payments=payments)


# ---------- lectura ----------


def get_reservation(db: Session, reservation_id: int) -> Reservation:
    """Reserva con cancha, cliente, autor y pagos, siempre leida de nuevo de la base."""
    reservation = db.scalars(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .options(
            joinedload(Reservation.court),
            joinedload(Reservation.customer),
            joinedload(Reservation.creator),
            selectinload(Reservation.payments).joinedload(Payment.creator),
        )
        .execution_options(populate_existing=True)
    ).first()
    if reservation is None:
        raise AppError(404, "NOT_FOUND", "La reserva no existe.")
    return reservation


@dataclass(frozen=True)
class ReservationFilters:
    date_from: date | None = None
    date_to: date | None = None
    all_dates: bool = False
    status: str = "active"
    payment_status: str | None = None
    q: str | None = None
    court_id: int | None = None


def _filtered(query: Select, filters: ReservationFilters, paid: ColumnElement) -> Select:
    if filters.date_from is not None:
        query = query.where(Reservation.starts_at >= local_datetime(filters.date_from, time()))
    if filters.date_to is not None:
        end = local_datetime(filters.date_to + timedelta(days=1), time())
        query = query.where(Reservation.starts_at < end)
    if filters.status != "all":
        query = query.where(Reservation.status == filters.status)
    if filters.court_id is not None:
        query = query.where(Reservation.court_id == filters.court_id)
    if filters.payment_status == "paid":
        query = query.where(paid >= Reservation.price)
    elif filters.payment_status == "partial":
        query = query.where(paid > 0, paid < Reservation.price)
    elif filters.payment_status == "pending":
        query = query.where(paid == 0, Reservation.price > 0)
    text = (filters.q or "").strip()
    if text:
        conditions = [Customer.full_name.ilike(f"%{escape_like(text)}%", escape="\\")]
        digits = text.replace(" ", "")
        if digits.isdigit():
            conditions.append(Customer.phone.like(f"%{digits}%"))
        query = query.where(or_(*conditions))
    return query


def list_reservations(
    db: Session, user: User, filters: ReservationFilters, params: PageParams, now: datetime
) -> tuple[list[ReservationOut], int]:
    """Listado con filtros. El trabajador solo ve las reservas que empiezan hoy, pida lo que
    pida; superadmin y administrador pueden pedir todas las fechas (PEN-19, BE-29)."""
    today = to_local(now).date()
    if user.role not in MANAGER_ROLES:
        filters = replace(filters, date_from=today, date_to=today, all_dates=False)
    elif filters.all_dates:
        filters = replace(filters, date_from=None, date_to=None)
    elif filters.date_from is None and filters.date_to is None:
        filters = replace(filters, date_from=today)
    if filters.date_from and filters.date_to and filters.date_from > filters.date_to:
        raise AppError(
            400, "INVALID_DATE_RANGE", "La fecha inicial no puede ser posterior a la final."
        )

    paid_sq = paid_amounts()
    paid = func.coalesce(paid_sq.c.paid, 0)
    base = (
        select(Reservation.id)
        .join(Reservation.customer)
        .outerjoin(paid_sq, paid_sq.c.reservation_id == Reservation.id)
    )
    total = db.scalar(select(func.count()).select_from(_filtered(base, filters, paid).subquery()))

    query = (
        select(Reservation, paid.label("paid"))
        .join(Reservation.customer)
        .outerjoin(paid_sq, paid_sq.c.reservation_id == Reservation.id)
        .options(
            contains_eager(Reservation.customer),
            joinedload(Reservation.court),
            joinedload(Reservation.creator),
        )
    )
    rows = db.execute(
        _filtered(query, filters, paid)
        .order_by(Reservation.starts_at, Reservation.id)
        .offset(params.offset)
        .limit(params.page_size)
    ).all()
    return [to_out(r, Decimal(p), now) for r, p in rows], total or 0


# ---------- horarios (BE-20, BE-21) ----------


def _time_range(court: Court, day: date, start: time, duration: int) -> tuple[datetime, datetime]:
    slot = court.slot_minutes
    start_minutes = start.hour * 60 + start.minute
    if (
        start.second
        or start.microsecond
        or start_minutes % slot
        or duration < court.min_duration_minutes
        or duration % slot
        or duration > MAX_DURATION_MINUTES
    ):
        raise AppError(
            400,
            "INVALID_TIME_RANGE",
            f"La hora y la duración van en pasos de {slot} minutos, "
            f"con un mínimo de {court.min_duration_minutes} minutos.",
        )
    starts_at = local_datetime(day, start)
    return starts_at, starts_at + timedelta(minutes=duration)


def _find_conflict(
    db: Session, court_id: int, starts_at: datetime, ends_at: datetime, exclude_id: int | None
) -> int | None:
    query = select(Reservation.id).where(
        Reservation.court_id == court_id,
        Reservation.status == "active",
        Reservation.starts_at < ends_at,
        Reservation.ends_at > starts_at,
    )
    if exclude_id is not None:
        query = query.where(Reservation.id != exclude_id)
    return db.scalars(query.order_by(Reservation.starts_at).limit(1)).first()


def _slot_taken(conflict_id: int | None) -> AppError:
    return AppError(
        409,
        "SLOT_TAKEN",
        "Ese horario ya está reservado.",
        {"conflicting_reservation_id": conflict_id},
    )


def _save_without_overlap(db: Session, reservation: Reservation) -> None:
    """Consulta antes y deja que la restriccion de exclusion decida en caso de carrera (B-24)."""
    args = (db, reservation.court_id, reservation.starts_at, reservation.ends_at, reservation.id)
    # Sin autoflush: el cambio pendiente se guarda abajo, dentro del punto de guardado.
    with db.no_autoflush:
        conflict = _find_conflict(*args)
    if conflict is not None:
        raise _slot_taken(conflict)
    try:
        with db.begin_nested():
            db.add(reservation)
            db.flush()
    except IntegrityError as exc:
        if sqlstate(exc) != EXCLUSION_VIOLATION:
            raise
        raise _slot_taken(_find_conflict(*args)) from exc


# ---------- escritura ----------


def _add_payment(
    db: Session,
    reservation: Reservation,
    paid_so_far: Decimal,
    data: PaymentIn,
    user: User,
    now: datetime,
) -> None:
    balance = reservation.price - paid_so_far
    if data.amount > balance:
        raise AppError(
            409,
            "PAYMENT_EXCEEDS_BALANCE",
            "El pago supera el saldo pendiente.",
            {"balance": f"{max(balance, ZERO):.2f}"},
        )
    paid_at = data.paid_at or now
    if paid_at.tzinfo is None:
        paid_at = paid_at.replace(tzinfo=business_tz())
    db.add(
        Payment(
            reservation_id=reservation.id,
            amount=data.amount,
            method=data.method,
            paid_at=paid_at,
            created_by=user.id,
        )
    )
    db.flush()


def create_reservation(
    db: Session, user: User, data: ReservationCreate, now: datetime
) -> Reservation:
    court = get_active_court(db, data.court_id)
    starts_at, ends_at = _time_range(court, data.date, data.start_time, data.duration_minutes)
    if data.customer_id is not None:
        customer = get_customer(db, data.customer_id)
    else:
        assert data.new_customer is not None
        customer = create_customer(db, data.new_customer)

    reservation = Reservation(
        court_id=court.id,
        customer_id=customer.id,
        starts_at=starts_at,
        ends_at=ends_at,
        price=data.price,
        notes=data.notes,
        created_by=user.id,
    )
    _save_without_overlap(db, reservation)
    if data.initial_payment is not None:
        _add_payment(db, reservation, ZERO, data.initial_payment, user, now)
    return reservation


def _lock(db: Session, reservation_id: int) -> Reservation:
    """Bloquea la fila para que dos pagos o cambios a la vez no se pisen."""
    reservation = db.scalars(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .with_for_update()
        .execution_options(populate_existing=True)
    ).first()
    if reservation is None:
        raise AppError(404, "NOT_FOUND", "La reserva no existe.")
    return reservation


def _not_editable() -> AppError:
    return AppError(409, "RESERVATION_NOT_EDITABLE", "La reserva está anulada y no se modifica.")


REQUIRED_ON_UPDATE = ("customer_id", "date", "start_time", "duration_minutes", "price")


def update_reservation(
    db: Session, user: User, reservation_id: int, data: ReservationUpdate
) -> Reservation:
    reservation = _lock(db, reservation_id)
    if reservation.status != "active":
        raise _not_editable()
    changes = data.model_dump(exclude_unset=True)
    missing = [f for f in REQUIRED_ON_UPDATE if f in changes and changes[f] is None]
    if missing:
        raise AppError(
            400,
            "VALIDATION_ERROR",
            "Revisa los datos enviados.",
            {"fields": [{"field": f, "message": "No puede ser vacío."} for f in missing]},
        )

    if "customer_id" in changes:
        reservation.customer_id = get_customer(db, changes["customer_id"]).id
    if "price" in changes:
        paid = _paid_of(db, reservation.id)
        if changes["price"] < paid:
            raise AppError(
                409,
                "PAYMENT_EXCEEDS_BALANCE",
                "El precio no puede ser menor que lo ya pagado.",
                {"paid_amount": f"{paid:.2f}"},
            )
        reservation.price = changes["price"]
    if "notes" in changes:
        reservation.notes = changes["notes"]

    if {"date", "start_time", "duration_minutes"} & changes.keys():
        starts = to_local(reservation.starts_at)
        duration = _minutes(reservation.ends_at - reservation.starts_at)
        court = db.get(Court, reservation.court_id)
        assert court is not None
        reservation.starts_at, reservation.ends_at = _time_range(
            court,
            changes.get("date", starts.date()),
            changes.get("start_time", starts.time()),
            changes.get("duration_minutes", duration),
        )
    reservation.updated_by = user.id
    _save_without_overlap(db, reservation)
    return reservation


def cancel_reservation(
    db: Session, user: User, reservation_id: int, reason: str, now: datetime
) -> Reservation:
    reservation = _lock(db, reservation_id)
    if reservation.status != "active":
        raise _not_editable()
    if user.role not in MANAGER_ROLES and _paid_of(db, reservation.id) > 0:
        raise AppError(
            409,
            "RESERVATION_HAS_PAYMENTS",
            "La reserva tiene pagos; solo un administrador puede anularla.",
        )
    reservation.status = "cancelled"
    reservation.cancelled_at = now
    reservation.cancelled_by = user.id
    reservation.cancel_reason = reason
    reservation.updated_by = user.id
    db.flush()
    return reservation


def add_payment(
    db: Session, user: User, reservation_id: int, data: PaymentIn, now: datetime
) -> Reservation:
    reservation = _lock(db, reservation_id)
    if reservation.status != "active":
        raise _not_editable()
    _add_payment(db, reservation, _paid_of(db, reservation.id), data, user, now)
    return reservation


def void_payment(db: Session, user: User, payment_id: int, reason: str, now: datetime) -> int:
    """Anula un pago (solo S y A, BE-26). Devuelve el id de la reserva."""
    if user.role not in MANAGER_ROLES:
        raise AppError(403, "FORBIDDEN", "Solo un administrador puede anular pagos.")
    payment = db.scalars(
        select(Payment)
        .where(Payment.id == payment_id)
        .with_for_update()
        .execution_options(populate_existing=True)
    ).first()
    if payment is None:
        raise AppError(404, "NOT_FOUND", "El pago no existe.")
    if payment.voided_at is not None:
        raise AppError(409, "PAYMENT_ALREADY_VOIDED", "El pago ya estaba anulado.")
    payment.voided_at = now
    payment.voided_by = user.id
    payment.void_reason = reason
    db.flush()
    return payment.reservation_id


# ---------- consultas por rango, para disponibilidad, inicio y reporte ----------


def active_reservations_between(
    db: Session, court_id: int, start: datetime, end: datetime
) -> list[tuple[Reservation, Decimal]]:
    """Reservas activas de una cancha que tocan [start, end), con lo pagado, por hora de inicio."""
    paid_sq = paid_amounts()
    paid = func.coalesce(paid_sq.c.paid, 0)
    rows = db.execute(
        select(Reservation, paid.label("paid"))
        .outerjoin(paid_sq, paid_sq.c.reservation_id == Reservation.id)
        .options(
            joinedload(Reservation.customer),
            joinedload(Reservation.court),
            joinedload(Reservation.creator),
        )
        .where(
            and_(
                Reservation.court_id == court_id,
                Reservation.status == "active",
                Reservation.starts_at < end,
                Reservation.ends_at > start,
            )
        )
        .order_by(Reservation.starts_at)
    ).all()
    return [(r, Decimal(p)) for r, p in rows]
