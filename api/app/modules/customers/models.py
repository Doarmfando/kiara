"""Tabla customers (MD-30, MD-31)."""

from sqlalchemy import CheckConstraint, Index, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, IdMixin, TimestampMixin


class Customer(IdMixin, TimestampMixin, Base):
    __tablename__ = "customers"
    __table_args__ = (
        CheckConstraint("phone ~ '^[0-9]{9}$'", name="phone_format"),
        CheckConstraint("length(btrim(full_name)) >= 2", name="full_name_length"),
    )

    full_name: Mapped[str] = mapped_column(Text)
    phone: Mapped[str] = mapped_column(Text, unique=True)
    notes: Mapped[str | None] = mapped_column(Text)


Index("ix_customers_full_name_lower", func.lower(Customer.full_name))
