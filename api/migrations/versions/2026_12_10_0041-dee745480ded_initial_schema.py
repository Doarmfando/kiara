"""Esquema inicial: users, courts, customers, reservations, payments (PEN-06).

Revision ID: dee745480ded
Revises:
Create Date: 2026-12-10 00:41:21.379242

Editada a mano (B-23): extension btree_gist antes de reservations y cancha inicial (MD-21).
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "dee745480ded"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _timestamps() -> list[sa.Column]:
    return [
        sa.Column("id", sa.BigInteger(), sa.Identity(always=False), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
    ]


def upgrade() -> None:
    # Necesaria para combinar court_id (=) con el rango de tiempo (&&) en la exclusion (ADR-08).
    op.execute("CREATE EXTENSION IF NOT EXISTS btree_gist")

    op.create_table(
        "courts",
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column(
            "hourly_rate",
            sa.Numeric(precision=10, scale=2),
            server_default=sa.text("40.00"),
            nullable=False,
        ),
        sa.Column("slot_minutes", sa.SmallInteger(), server_default=sa.text("30"), nullable=False),
        sa.Column(
            "min_duration_minutes", sa.SmallInteger(), server_default=sa.text("30"), nullable=False
        ),
        sa.Column(
            "default_duration_minutes",
            sa.SmallInteger(),
            server_default=sa.text("60"),
            nullable=False,
        ),
        sa.Column("day_view_start", sa.Time(), server_default=sa.text("'15:00'"), nullable=False),
        sa.Column("day_view_end", sa.Time(), server_default=sa.text("'02:00'"), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        *_timestamps(),
        sa.CheckConstraint("hourly_rate >= 0", name=op.f("ck_courts_hourly_rate_non_negative")),
        sa.CheckConstraint(
            "min_duration_minutes > 0 AND default_duration_minutes >= min_duration_minutes",
            name=op.f("ck_courts_durations"),
        ),
        sa.CheckConstraint("slot_minutes > 0", name=op.f("ck_courts_slot_minutes_positive")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_courts")),
        sa.UniqueConstraint("name", name=op.f("uq_courts_name")),
    )

    op.create_table(
        "customers",
        sa.Column("full_name", sa.Text(), nullable=False),
        sa.Column("phone", sa.Text(), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        *_timestamps(),
        sa.CheckConstraint("phone ~ '^[0-9]{9}$'", name=op.f("ck_customers_phone_format")),
        sa.CheckConstraint(
            "length(btrim(full_name)) >= 2", name=op.f("ck_customers_full_name_length")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_customers")),
        sa.UniqueConstraint("phone", name=op.f("uq_customers_phone")),
    )
    op.create_index(
        "ix_customers_full_name_lower",
        "customers",
        [sa.literal_column("lower(full_name)")],
        unique=False,
    )

    op.create_table(
        "users",
        sa.Column("username", sa.Text(), nullable=False),
        sa.Column("full_name", sa.Text(), nullable=False),
        sa.Column("password_hash", sa.Text(), nullable=False),
        sa.Column("role", sa.Text(), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        *_timestamps(),
        sa.CheckConstraint("role IN ('superadmin', 'admin', 'staff')", name=op.f("ck_users_role")),
        sa.CheckConstraint("username = lower(username)", name=op.f("ck_users_username_lowercase")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("username", name=op.f("uq_users_username")),
    )

    op.create_table(
        "reservations",
        sa.Column("court_id", sa.BigInteger(), nullable=False),
        sa.Column("customer_id", sa.BigInteger(), nullable=False),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("price", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("status", sa.Text(), server_default=sa.text("'active'"), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("cancelled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("cancelled_by", sa.BigInteger(), nullable=True),
        sa.Column("cancel_reason", sa.Text(), nullable=True),
        sa.Column("created_by", sa.BigInteger(), nullable=False),
        sa.Column("updated_by", sa.BigInteger(), nullable=True),
        *_timestamps(),
        postgresql.ExcludeConstraint(
            (sa.column("court_id"), "="),
            (sa.text("tstzrange(starts_at, ends_at, '[)')"), "&&"),
            where=sa.text("status = 'active'"),
            using="gist",
            name="ex_reservations_no_overlap",
        ),
        sa.CheckConstraint(
            "(status = 'active' AND cancelled_at IS NULL AND cancelled_by IS NULL"
            " AND cancel_reason IS NULL)"
            " OR (status = 'cancelled' AND cancelled_at IS NOT NULL AND cancelled_by IS NOT NULL"
            " AND cancel_reason IS NOT NULL)",
            name=op.f("ck_reservations_cancellation_fields"),
        ),
        sa.CheckConstraint(
            "status IN ('active', 'cancelled')", name=op.f("ck_reservations_status")
        ),
        sa.CheckConstraint("ends_at > starts_at", name=op.f("ck_reservations_ends_after_starts")),
        sa.CheckConstraint("price >= 0", name=op.f("ck_reservations_price_non_negative")),
        sa.ForeignKeyConstraint(
            ["cancelled_by"], ["users.id"], name=op.f("fk_reservations_cancelled_by_users")
        ),
        sa.ForeignKeyConstraint(
            ["court_id"], ["courts.id"], name=op.f("fk_reservations_court_id_courts")
        ),
        sa.ForeignKeyConstraint(
            ["created_by"], ["users.id"], name=op.f("fk_reservations_created_by_users")
        ),
        sa.ForeignKeyConstraint(
            ["customer_id"], ["customers.id"], name=op.f("fk_reservations_customer_id_customers")
        ),
        sa.ForeignKeyConstraint(
            ["updated_by"], ["users.id"], name=op.f("fk_reservations_updated_by_users")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reservations")),
    )
    op.create_index(op.f("ix_reservations_court_id"), "reservations", ["court_id"], unique=False)
    op.create_index(
        op.f("ix_reservations_customer_id"), "reservations", ["customer_id"], unique=False
    )
    op.create_index(op.f("ix_reservations_starts_at"), "reservations", ["starts_at"], unique=False)

    op.create_table(
        "payments",
        sa.Column("reservation_id", sa.BigInteger(), nullable=False),
        sa.Column("amount", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("method", sa.Text(), nullable=False),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_by", sa.BigInteger(), nullable=False),
        sa.Column("voided_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("voided_by", sa.BigInteger(), nullable=True),
        sa.Column("void_reason", sa.Text(), nullable=True),
        *_timestamps(),
        sa.CheckConstraint("method IN ('yape', 'cash')", name=op.f("ck_payments_method")),
        sa.CheckConstraint(
            "(voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL)"
            " OR (voided_at IS NOT NULL AND voided_by IS NOT NULL AND void_reason IS NOT NULL)",
            name=op.f("ck_payments_void_fields"),
        ),
        sa.CheckConstraint("amount > 0", name=op.f("ck_payments_amount_positive")),
        sa.ForeignKeyConstraint(
            ["created_by"], ["users.id"], name=op.f("fk_payments_created_by_users")
        ),
        sa.ForeignKeyConstraint(
            ["reservation_id"],
            ["reservations.id"],
            name=op.f("fk_payments_reservation_id_reservations"),
        ),
        sa.ForeignKeyConstraint(
            ["voided_by"], ["users.id"], name=op.f("fk_payments_voided_by_users")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_payments")),
    )
    op.create_index(
        op.f("ix_payments_reservation_id"), "payments", ["reservation_id"], unique=False
    )

    # Cancha inicial con los valores por defecto: 40 soles por hora, jornada 15:00 a 02:00.
    op.execute("INSERT INTO courts (name) VALUES ('Cancha 1')")


def downgrade() -> None:
    op.drop_index(op.f("ix_payments_reservation_id"), table_name="payments")
    op.drop_table("payments")
    op.drop_index(op.f("ix_reservations_starts_at"), table_name="reservations")
    op.drop_index(op.f("ix_reservations_customer_id"), table_name="reservations")
    op.drop_index(op.f("ix_reservations_court_id"), table_name="reservations")
    op.drop_table("reservations")
    op.drop_table("users")
    op.drop_index("ix_customers_full_name_lower", table_name="customers")
    op.drop_table("customers")
    op.drop_table("courts")
    # btree_gist se deja instalada: puede usarla otra cosa en la base.
