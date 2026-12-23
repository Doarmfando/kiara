"""Reglas de clientes (SPEC-03, DA-13, BE-30)."""

from sqlalchemy import exists, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.db import FOREIGN_KEY_VIOLATION, UNIQUE_VIOLATION, escape_like, sqlstate
from app.core.errors import AppError
from app.core.schemas import PageParams
from app.modules.customers.models import Customer
from app.modules.customers.schemas import CustomerCreate, CustomerUpdate
from app.modules.reservations.models import Reservation
from app.modules.users.models import User

MANAGER_ROLES = ("superadmin", "admin")


def _phone_taken(customer_id: int) -> AppError:
    return AppError(
        409,
        "PHONE_TAKEN",
        "Ese teléfono ya pertenece a otro cliente.",
        {"customer_id": customer_id},
    )


def _has_reservations() -> AppError:
    return AppError(
        409,
        "CUSTOMER_HAS_RESERVATIONS",
        "Este cliente tiene alquileres registrados: no se puede borrar.",
    )


def _owner_of_phone(db: Session, phone: str) -> int | None:
    return db.scalars(select(Customer.id).where(Customer.phone == phone)).first()


def get_customer(db: Session, customer_id: int) -> Customer:
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise AppError(404, "NOT_FOUND", "El cliente no existe.")
    return customer


def list_customers(db: Session, q: str | None, params: PageParams) -> tuple[list[Customer], int]:
    query = select(Customer)
    text = (q or "").strip()
    if text:
        pattern = f"%{escape_like(text)}%"
        conditions = [Customer.full_name.ilike(pattern, escape="\\")]
        digits = text.replace(" ", "")
        if digits.isdigit():
            conditions.append(Customer.phone.like(f"%{digits}%"))
        query = query.where(or_(*conditions))
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(
        query.order_by(func.lower(Customer.full_name), Customer.id)
        .offset(params.offset)
        .limit(params.page_size)
    )
    return list(items), total


def create_customer(db: Session, data: CustomerCreate) -> Customer:
    """Crea el cliente sin confirmar la transaccion: quien llama decide cuando hacer commit."""
    existing = _owner_of_phone(db, data.phone)
    if existing is not None:
        raise _phone_taken(existing)
    customer = Customer(full_name=data.full_name, phone=data.phone, notes=data.notes)
    try:
        # Punto de guardado: si otro registro gano el telefono, solo se deshace este insert.
        with db.begin_nested():
            db.add(customer)
            db.flush()
    except IntegrityError as exc:
        if sqlstate(exc) != UNIQUE_VIOLATION:
            raise
        raise _phone_taken(_owner_of_phone(db, data.phone) or 0) from exc
    return customer


def update_customer(db: Session, customer_id: int, data: CustomerUpdate) -> Customer:
    customer = get_customer(db, customer_id)
    changes = data.model_dump(exclude_unset=True)
    if "full_name" in changes and changes["full_name"] is None:
        raise AppError(400, "VALIDATION_ERROR", "El nombre es obligatorio.")
    if "phone" in changes:
        if changes["phone"] is None:
            raise AppError(400, "VALIDATION_ERROR", "El teléfono es obligatorio.")
        owner = _owner_of_phone(db, changes["phone"])
        if owner is not None and owner != customer.id:
            raise _phone_taken(owner)
    for field, value in changes.items():
        setattr(customer, field, value)
    try:
        with db.begin_nested():
            db.flush()
    except IntegrityError as exc:
        if sqlstate(exc) != UNIQUE_VIOLATION:
            raise
        raise _phone_taken(_owner_of_phone(db, customer.phone) or 0) from exc
    return customer


def delete_customer(db: Session, actor: User, customer_id: int) -> None:
    """Borra solo clientes sin reservas, ni anuladas, para no perder historia (BE-30)."""
    if actor.role not in MANAGER_ROLES:
        raise AppError(403, "FORBIDDEN", "Solo un administrador puede borrar clientes.")
    customer = get_customer(db, customer_id)
    if db.scalar(select(exists().where(Reservation.customer_id == customer.id))):
        raise _has_reservations()
    try:
        # Si justo se registra una reserva para este cliente, la clave foranea lo detiene.
        with db.begin_nested():
            db.delete(customer)
            db.flush()
    except IntegrityError as exc:
        if sqlstate(exc) != FOREIGN_KEY_VIOLATION:
            raise
        raise _has_reservations() from exc
