"""Reglas que garantiza la base de datos (PEN-06; SPEC-04 CA-01, CA-03, CA-04, CA-12; MD-xx)."""

from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Court, Customer, Payment, Reservation, User

LIMA = ZoneInfo("America/Lima")
EXCLUSION_VIOLATION = "23P01"
CHECK_VIOLATION = "23514"
UNIQUE_VIOLATION = "23505"


def lima(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 12, day, hour, minute, tzinfo=LIMA)


@pytest.fixture
def base(db: Session) -> dict[str, int]:
    court = db.scalars(select(Court).where(Court.name == "Cancha 1")).one()
    user = User(username="persona1", full_name="Persona Uno", password_hash="x", role="admin")
    customer = Customer(full_name="Cliente Uno", phone="999000001")
    db.add_all([user, customer])
    db.flush()
    return {"court": court.id, "user": user.id, "customer": customer.id}


def reserve(db: Session, base: dict[str, int], start: datetime, end: datetime) -> Reservation:
    reservation = Reservation(
        court_id=base["court"],
        customer_id=base["customer"],
        starts_at=start,
        ends_at=end,
        price=Decimal("40.00"),
        created_by=base["user"],
    )
    db.add(reservation)
    db.flush()
    return reservation


def sqlstate(exc: IntegrityError) -> str | None:
    return getattr(exc.orig, "sqlstate", None)


def test_initial_court_has_default_values(db: Session) -> None:
    court = db.scalars(select(Court).where(Court.name == "Cancha 1")).one()
    assert court.hourly_rate == Decimal("40.00")
    assert court.slot_minutes == 30
    assert court.min_duration_minutes == 30
    assert court.default_duration_minutes == 60


def test_overlapping_active_reservations_are_rejected(db: Session, base: dict[str, int]) -> None:
    reserve(db, base, lima(10, 18), lima(10, 19))
    with pytest.raises(IntegrityError) as exc:
        reserve(db, base, lima(10, 18, 30), lima(10, 20))
    assert sqlstate(exc.value) == EXCLUSION_VIOLATION


def test_adjacent_reservations_are_allowed(db: Session, base: dict[str, int]) -> None:
    reserve(db, base, lima(10, 18), lima(10, 19))
    reserve(db, base, lima(10, 19), lima(10, 20, 30))


def test_cancelled_reservation_frees_the_slot(db: Session, base: dict[str, int]) -> None:
    first = reserve(db, base, lima(10, 18), lima(10, 19))
    first.status = "cancelled"
    first.cancelled_at = lima(10, 12)
    first.cancelled_by = base["user"]
    first.cancel_reason = "Cliente no puede venir"
    db.flush()
    reserve(db, base, lima(10, 18), lima(10, 19))


def test_reservation_crossing_midnight_blocks_next_day(db: Session, base: dict[str, int]) -> None:
    reserve(db, base, lima(10, 23), lima(11, 1))
    with pytest.raises(IntegrityError) as exc:
        reserve(db, base, lima(11, 0, 30), lima(11, 1, 30))
    assert sqlstate(exc.value) == EXCLUSION_VIOLATION


def test_other_court_does_not_conflict(db: Session, base: dict[str, int]) -> None:
    reserve(db, base, lima(10, 18), lima(10, 19))
    other = Court(name="Cancha 2")
    db.add(other)
    db.flush()
    reserve(db, {**base, "court": other.id}, lima(10, 18), lima(10, 19))


def test_cancelled_status_requires_reason(db: Session, base: dict[str, int]) -> None:
    reservation = reserve(db, base, lima(10, 18), lima(10, 19))
    reservation.status = "cancelled"
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_end_must_be_after_start(db: Session, base: dict[str, int]) -> None:
    with pytest.raises(IntegrityError) as exc:
        reserve(db, base, lima(10, 19), lima(10, 18))
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_customer_phone_must_have_nine_digits(db: Session) -> None:
    db.add(Customer(full_name="Cliente Dos", phone="12345"))
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_customer_phone_is_unique(db: Session, base: dict[str, int]) -> None:
    db.add(Customer(full_name="Cliente Repetido", phone="999000001"))
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == UNIQUE_VIOLATION


def test_payment_amount_must_be_positive(db: Session, base: dict[str, int]) -> None:
    reservation = reserve(db, base, lima(10, 18), lima(10, 19))
    db.add(
        Payment(
            reservation_id=reservation.id,
            amount=Decimal("0"),
            method="yape",
            paid_at=lima(10, 18),
            created_by=base["user"],
        )
    )
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_payment_method_is_yape_or_cash(db: Session, base: dict[str, int]) -> None:
    reservation = reserve(db, base, lima(10, 18), lima(10, 19))
    db.add(
        Payment(
            reservation_id=reservation.id,
            amount=Decimal("20.00"),
            method="card",
            paid_at=lima(10, 18),
            created_by=base["user"],
        )
    )
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_username_must_be_lowercase(db: Session) -> None:
    db.add(User(username="Persona2", full_name="Persona Dos", password_hash="x", role="staff"))
    with pytest.raises(IntegrityError) as exc:
        db.flush()
    assert sqlstate(exc.value) == CHECK_VIOLATION


def test_initial_users_are_seeded(db: Session) -> None:
    rows = db.execute(
        select(User.username, User.role, User.password_hash, User.is_active).where(
            User.username.in_(["brando", "fabio", "kiara"])
        )
    ).all()
    found = {row.username: row for row in rows}
    assert {name: row.role for name, row in found.items()} == {
        "brando": "superadmin",
        "fabio": "superadmin",
        "kiara": "admin",
    }
    assert all(row.password_hash.startswith("$argon2id$") for row in rows)
    assert all(row.is_active for row in rows)


def test_admin_no_longer_has_seed_password(db: Session) -> None:
    seed_hash = (
        "$argon2id$v=19$m=65536,t=3,p=4$RHVUY/6PelyDyYMija/hWA"
        "$cgpG0RsVgAQQTJVVgbVuh+pebvJUeI/Da3Q99TFWxWU"
    )
    current = db.scalars(select(User.password_hash).where(User.username == "kiara")).one()
    assert current.startswith("$argon2id$")
    assert current != seed_hash
