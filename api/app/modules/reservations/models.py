"""Tablas reservations y payments (MD-40 a MD-52, ADR-08, ADR-09)."""

from datetime import datetime
from decimal import Decimal

from sqlalchemy import BigInteger, CheckConstraint, DateTime, ForeignKey, Numeric, Text, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base, IdMixin, TimestampMixin
from app.modules.courts.models import Court
from app.modules.customers.models import Customer
from app.modules.users.models import User

RESERVATION_STATUSES = ("active", "cancelled")
PAYMENT_METHODS = ("yape", "cash")


class Reservation(IdMixin, TimestampMixin, Base):
    __tablename__ = "reservations"
    __table_args__ = (
        CheckConstraint("ends_at > starts_at", name="ends_after_starts"),
        CheckConstraint("price >= 0", name="price_non_negative"),
        CheckConstraint("status IN ('active', 'cancelled')", name="status"),
        CheckConstraint(
            "(status = 'active' AND cancelled_at IS NULL AND cancelled_by IS NULL"
            " AND cancel_reason IS NULL)"
            " OR (status = 'cancelled' AND cancelled_at IS NOT NULL AND cancelled_by IS NOT NULL"
            " AND cancel_reason IS NOT NULL)",
            name="cancellation_fields",
        ),
        # Sin cruces entre reservas activas de la misma cancha. '[)' permite 18-19 y 19-20.
        ExcludeConstraint(
            ("court_id", "="),
            (text("tstzrange(starts_at, ends_at, '[)')"), "&&"),
            using="gist",
            where=text("status = 'active'"),
            name="ex_reservations_no_overlap",
        ),
    )

    court_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("courts.id"), index=True)
    customer_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("customers.id"), index=True)
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    status: Mapped[str] = mapped_column(Text, server_default=text("'active'"))
    notes: Mapped[str | None] = mapped_column(Text)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancelled_by: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("users.id"))
    cancel_reason: Mapped[str | None] = mapped_column(Text)
    created_by: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"))
    updated_by: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("users.id"))

    court: Mapped[Court] = relationship()
    customer: Mapped[Customer] = relationship()
    creator: Mapped[User] = relationship(foreign_keys=[created_by])
    payments: Mapped[list["Payment"]] = relationship(
        back_populates="reservation", order_by=lambda: (Payment.paid_at, Payment.id)
    )


class Payment(IdMixin, TimestampMixin, Base):
    __tablename__ = "payments"
    __table_args__ = (
        CheckConstraint("amount > 0", name="amount_positive"),
        CheckConstraint("method IN ('yape', 'cash')", name="method"),
        CheckConstraint(
            "(voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL)"
            " OR (voided_at IS NOT NULL AND voided_by IS NOT NULL AND void_reason IS NOT NULL)",
            name="void_fields",
        ),
    )

    reservation_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("reservations.id"), index=True
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    method: Mapped[str] = mapped_column(Text)
    paid_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_by: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"))
    voided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    voided_by: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("users.id"))
    void_reason: Mapped[str | None] = mapped_column(Text)

    reservation: Mapped[Reservation] = relationship(back_populates="payments")
    creator: Mapped[User] = relationship(foreign_keys=[created_by])
