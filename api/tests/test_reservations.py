"""Reservas y pagos (SPEC-04, SPEC-05, SPEC-08 CA-02). Datos sinteticos."""

from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, date, time
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, delete, select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.timezone import now_local
from app.models import Court, Customer, Payment, Reservation, User
from app.modules.reservations import service
from app.modules.reservations.schemas import ReservationCreate
from tests.conftest import login


@pytest.fixture
def customer_id(as_admin: TestClient) -> int:
    response = as_admin.post(
        "/api/customers", json={"full_name": "Cliente Uno", "phone": "999000001"}
    )
    return response.json()["id"]


def reserve(
    client: TestClient,
    customer_id: int,
    day: str = "2026-12-10",
    start: str = "19:00",
    minutes: int = 60,
    price: str = "40.00",
    **extra: object,
):
    body = {
        "customer_id": customer_id,
        "date": day,
        "start_time": start,
        "duration_minutes": minutes,
        "price": price,
        **extra,
    }
    return client.post("/api/reservations", json=body)


def test_create_returns_lima_times(as_admin: TestClient, customer_id: int) -> None:
    """CA-07: 19:00 del 9 se devuelve con desplazamiento de Lima."""
    response = reserve(as_admin, customer_id, day="2026-12-09")
    assert response.status_code == 201, response.text
    body = response.json()
    assert body["starts_at"] == "2026-12-09T19:00:00-05:00"
    assert body["ends_at"] == "2026-12-09T20:00:00-05:00"
    assert body["date"] == "2026-12-09"
    assert body["start_time"] == "19:00"
    assert body["end_time"] == "20:00"
    assert body["duration_minutes"] == 60
    assert body["price"] == "40.00"
    assert body["paid_amount"] == "0.00"
    assert body["balance"] == "40.00"
    assert body["payment_status"] == "pending"
    assert body["status"] == "active"
    assert body["is_finished"] is True  # ya paso respecto de la hora fija (10 a las 12:00)
    assert body["customer"]["full_name"] == "Cliente Uno"
    assert body["court"]["name"] == "Cancha 1"
    assert body["payments"] == []


def test_stored_in_utc(as_admin: TestClient, customer_id: int, db: Session) -> None:
    """CA-07: se guarda como 00:00 UTC del dia siguiente."""
    reservation_id = reserve(as_admin, customer_id, day="2026-12-09").json()["id"]
    starts_at = db.scalar(select(Reservation.starts_at).where(Reservation.id == reservation_id))
    assert starts_at.astimezone(UTC).isoformat() == "2026-12-10T00:00:00+00:00"


def test_overlap_is_rejected(as_admin: TestClient, customer_id: int) -> None:
    """CA-01."""
    first = reserve(as_admin, customer_id, start="19:00", minutes=60).json()
    response = reserve(as_admin, customer_id, start="19:30", minutes=60)
    assert response.status_code == 409
    assert response.json()["code"] == "SLOT_TAKEN"
    assert response.json()["details"]["conflicting_reservation_id"] == first["id"]


def test_back_to_back_reservations(as_admin: TestClient, customer_id: int) -> None:
    """CA-03."""
    assert reserve(as_admin, customer_id, start="18:00", minutes=60).status_code == 201
    assert reserve(as_admin, customer_id, start="19:00", minutes=90).status_code == 201


@pytest.mark.parametrize(
    ("start", "minutes", "expected"),
    [
        ("19:15", 60, 400),
        ("19:00", 45, 400),
        ("19:00", 0, 400),
        ("19:00", -30, 400),
        ("19:00", 30, 201),
        ("19:00", 90, 201),
        ("19:00", 150, 201),
    ],
)
def test_time_steps(
    as_admin: TestClient, customer_id: int, start: str, minutes: int, expected: int
) -> None:
    """CA-05."""
    response = reserve(as_admin, customer_id, start=start, minutes=minutes)
    assert response.status_code == expected, response.text
    if expected == 400:
        assert response.json()["code"] == "INVALID_TIME_RANGE"


def test_crossing_midnight(as_admin: TestClient, customer_id: int) -> None:
    """CA-12: 23:00 por 120 minutos ocupa hasta la 01:00 del dia siguiente."""
    body = reserve(as_admin, customer_id, start="23:00", minutes=120).json()
    assert body["ends_at"] == "2026-12-11T01:00:00-05:00"
    assert body["end_time"] == "01:00"
    response = reserve(as_admin, customer_id, day="2026-12-11", start="00:00", minutes=60)
    assert response.status_code == 409
    response = reserve(as_admin, customer_id, day="2026-12-11", start="01:00", minutes=60)
    assert response.status_code == 201


def test_cancel_frees_the_slot(as_admin: TestClient, customer_id: int) -> None:
    """CA-04."""
    first = reserve(as_admin, customer_id).json()
    response = as_admin.post(f"/api/reservations/{first['id']}/cancel", json={"reason": "No vino"})
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert response.json()["cancel_reason"] == "No vino"
    assert reserve(as_admin, customer_id).status_code == 201


def test_cancel_requires_reason(as_admin: TestClient, customer_id: int) -> None:
    reservation = reserve(as_admin, customer_id).json()
    response = as_admin.post(f"/api/reservations/{reservation['id']}/cancel", json={"reason": " "})
    assert response.status_code == 400


def test_cancelled_is_not_editable(as_admin: TestClient, customer_id: int) -> None:
    """CA-08 y BE-22."""
    reservation = reserve(as_admin, customer_id).json()
    url = f"/api/reservations/{reservation['id']}"
    as_admin.post(f"{url}/cancel", json={"reason": "No vino"})
    for response in (
        as_admin.patch(url, json={"notes": "x"}),
        as_admin.post(f"{url}/payments", json={"amount": "10.00", "method": "cash"}),
        as_admin.post(f"{url}/cancel", json={"reason": "Otra vez"}),
    ):
        assert response.status_code == 409
        assert response.json()["code"] == "RESERVATION_NOT_EDITABLE"


def test_staff_cannot_cancel_with_payments(
    as_admin: TestClient, customer_id: int, make_user
) -> None:
    """CA-09: el trabajador anula solo sin pagos; el administrador siempre."""
    paid = reserve(
        as_admin, customer_id, initial_payment={"amount": "10.00", "method": "yape"}
    ).json()
    unpaid = reserve(as_admin, customer_id, start="21:00").json()

    make_user("staff1", role="staff")
    login(as_admin, "staff1")
    response = as_admin.post(f"/api/reservations/{paid['id']}/cancel", json={"reason": "No vino"})
    assert response.status_code == 409
    assert response.json()["code"] == "RESERVATION_HAS_PAYMENTS"
    response = as_admin.post(f"/api/reservations/{unpaid['id']}/cancel", json={"reason": "No vino"})
    assert response.status_code == 200

    login(as_admin, "admin1")
    response = as_admin.post(f"/api/reservations/{paid['id']}/cancel", json={"reason": "No vino"})
    assert response.status_code == 200


def test_create_with_new_customer_and_payment(as_staff: TestClient) -> None:
    """CA-10: cliente, reserva y pago en una sola operacion."""
    response = as_staff.post(
        "/api/reservations",
        json={
            "new_customer": {"full_name": "Cliente Nuevo", "phone": "988000001"},
            "date": "2026-12-10",
            "start_time": "20:00",
            "duration_minutes": 60,
            "price": "40.00",
            "initial_payment": {"amount": "20.00", "method": "yape"},
        },
    )
    assert response.status_code == 201, response.text
    body = response.json()
    assert body["customer"]["phone"] == "988000001"
    assert body["payment_status"] == "partial"
    assert body["balance"] == "20.00"
    assert len(body["payments"]) == 1
    assert body["payments"][0]["method"] == "yape"


def test_failed_payment_leaves_nothing(as_staff: TestClient, db: Session) -> None:
    """CA-10: si el pago falla, no queda ni el cliente ni la reserva."""
    response = as_staff.post(
        "/api/reservations",
        json={
            "new_customer": {"full_name": "Cliente Nuevo", "phone": "988000001"},
            "date": "2026-12-10",
            "start_time": "20:00",
            "duration_minutes": 60,
            "price": "40.00",
            "initial_payment": {"amount": "50.00", "method": "cash"},
        },
    )
    assert response.status_code == 409
    assert response.json()["code"] == "PAYMENT_EXCEEDS_BALANCE"
    assert db.scalar(select(Customer.id).where(Customer.phone == "988000001")) is None
    assert db.scalar(select(Reservation.id)) is None


def test_customer_choice_is_required(as_admin: TestClient, customer_id: int) -> None:
    both = reserve(as_admin, customer_id, new_customer={"full_name": "Otro", "phone": "988000001"})
    assert both.status_code == 400
    neither = as_admin.post(
        "/api/reservations",
        json={"date": "2026-12-10", "start_time": "19:00", "duration_minutes": 60, "price": "1"},
    )
    assert neither.status_code == 400


def test_unknown_customer_is_404(as_admin: TestClient) -> None:
    assert reserve(as_admin, 999999).status_code == 404


def test_price_is_free(as_admin: TestClient, customer_id: int) -> None:
    """SPEC-08 CA-02 y BE-27."""
    body = reserve(as_admin, customer_id, price="35.00").json()
    assert body["price"] == "35.00"
    assert reserve(as_admin, customer_id, start="21:00", price="0").json()["payment_status"] == (
        "paid"
    )
    assert reserve(as_admin, customer_id, start="22:00", price="-1").status_code == 400
    assert reserve(as_admin, customer_id, start="22:00", price="10.123").status_code == 400


def test_past_dates_are_allowed(as_admin: TestClient, customer_id: int) -> None:
    """DA-12."""
    assert reserve(as_admin, customer_id, day="2026-01-05").status_code == 201


def test_reschedule(as_admin: TestClient, customer_id: int) -> None:
    """Reprogramar sobre su propio horario es valido; sobre otro, 409."""
    first = reserve(as_admin, customer_id, start="19:00", minutes=60).json()
    reserve(as_admin, customer_id, start="21:00", minutes=60)
    url = f"/api/reservations/{first['id']}"
    response = as_admin.patch(url, json={"start_time": "19:30"})
    assert response.status_code == 200, response.text
    assert response.json()["start_time"] == "19:30"
    assert response.json()["end_time"] == "20:30"
    response = as_admin.patch(url, json={"duration_minutes": 120})
    assert response.status_code == 409
    assert response.json()["code"] == "SLOT_TAKEN"
    response = as_admin.patch(url, json={"date": "2026-12-12", "duration_minutes": 120})
    assert response.status_code == 200
    assert response.json()["date"] == "2026-12-12"
    assert response.json()["duration_minutes"] == 120
    assert as_admin.patch(url, json={"date": None}).status_code == 400


def test_payments_flow(as_admin: TestClient, customer_id: int) -> None:
    """SPEC-05 CA-01 a CA-04 y CA-06."""
    reservation = reserve(as_admin, customer_id, minutes=120, price="80.00").json()
    url = f"/api/reservations/{reservation['id']}/payments"

    body = as_admin.post(url, json={"amount": "30.00", "method": "yape"}).json()
    assert (body["payment_status"], body["balance"], body["paid_amount"]) == (
        "partial",
        "50.00",
        "30.00",
    )

    response = as_admin.post(url, json={"amount": "50.01", "method": "cash"})
    assert response.status_code == 409
    assert response.json()["code"] == "PAYMENT_EXCEEDS_BALANCE"

    body = as_admin.post(url, json={"amount": "50.00", "method": "cash"}).json()
    assert (body["payment_status"], body["balance"]) == ("paid", "0.00")
    cash = next(p for p in body["payments"] if p["method"] == "cash")

    response = as_admin.post(f"/api/payments/{cash['id']}/void", json={"reason": "Error"})
    assert response.status_code == 200
    body = response.json()
    assert (body["payment_status"], body["balance"]) == ("partial", "50.00")
    assert next(p for p in body["payments"] if p["id"] == cash["id"])["is_voided"] is True

    again = as_admin.post(f"/api/payments/{cash['id']}/void", json={"reason": "Error"})
    assert again.status_code == 409
    assert again.json()["code"] == "PAYMENT_ALREADY_VOIDED"


def test_staff_cannot_void_payment(as_admin: TestClient, customer_id: int, make_user) -> None:
    """SPEC-05 CA-05."""
    body = reserve(
        as_admin, customer_id, initial_payment={"amount": "10.00", "method": "cash"}
    ).json()
    make_user("staff1", role="staff")
    login(as_admin, "staff1")
    payment_id = body["payments"][0]["id"]
    response = as_admin.post(f"/api/payments/{payment_id}/void", json={"reason": "Error"})
    assert response.status_code == 403


def test_price_below_paid_is_rejected(as_admin: TestClient, customer_id: int) -> None:
    """BE-23."""
    body = reserve(
        as_admin, customer_id, initial_payment={"amount": "30.00", "method": "cash"}
    ).json()
    response = as_admin.patch(f"/api/reservations/{body['id']}", json={"price": "20.00"})
    assert response.status_code == 409
    assert response.json()["code"] == "PAYMENT_EXCEEDS_BALANCE"


def test_list_filters(as_admin: TestClient, customer_id: int) -> None:
    other = as_admin.post(
        "/api/customers", json={"full_name": "Maria Diaz", "phone": "988000002"}
    ).json()["id"]
    a = reserve(as_admin, customer_id, day="2026-12-10", start="19:00").json()
    b = reserve(
        as_admin, other, day="2026-12-11", initial_payment={"amount": "40", "method": "cash"}
    ).json()
    c = reserve(as_admin, customer_id, day="2026-12-12").json()
    as_admin.post(f"/api/reservations/{c['id']}/cancel", json={"reason": "No vino"})
    old = reserve(as_admin, customer_id, day="2026-12-01").json()

    def ids(**params: object) -> list[int]:
        response = as_admin.get("/api/reservations", params=params)
        assert response.status_code == 200, response.text
        return [item["id"] for item in response.json()["items"]]

    assert ids() == [a["id"], b["id"]]  # sin fechas: desde hoy y solo activas
    assert ids(date_from="2026-12-01", date_to="2026-12-31", status="all") == [
        old["id"],
        a["id"],
        b["id"],
        c["id"],
    ]
    assert ids(date_from="2026-12-11", date_to="2026-12-11") == [b["id"]]
    assert ids(status="cancelled") == [c["id"]]
    assert ids(payment_status="paid") == [b["id"]]
    assert ids(payment_status="pending") == [a["id"]]
    assert ids(q="maria") == [b["id"]]
    assert ids(q="988000002") == [b["id"]]

    response = as_admin.get(
        "/api/reservations", params={"date_from": "2026-12-12", "date_to": "2026-12-10"}
    )
    assert response.status_code == 400
    assert response.json()["code"] == "INVALID_DATE_RANGE"


def test_list_all_dates(as_admin: TestClient, customer_id: int) -> None:
    """PEN-19: superadmin y administrador pueden ver todas las fechas; gana sobre las fechas."""
    old = reserve(as_admin, customer_id, day="2026-12-01").json()
    today = reserve(as_admin, customer_id, day="2026-12-10").json()
    later = reserve(as_admin, customer_id, day="2027-01-05").json()
    response = as_admin.get(
        "/api/reservations", params={"all_dates": "true", "date_from": "2026-12-10"}
    )
    assert response.status_code == 200, response.text
    assert [item["id"] for item in response.json()["items"]] == [
        old["id"],
        today["id"],
        later["id"],
    ]


def test_staff_only_sees_today(as_admin: TestClient, customer_id: int, make_user) -> None:
    """PEN-19 (BE-29): el trabajador solo ve las reservas que empiezan hoy, pida lo que pida."""
    reserve(as_admin, customer_id, day="2026-12-09", start="23:00", minutes=120)
    morning = reserve(as_admin, customer_id, day="2026-12-10", start="08:00").json()
    night = reserve(as_admin, customer_id, day="2026-12-10", start="23:30").json()
    tomorrow = reserve(as_admin, customer_id, day="2026-12-11").json()

    make_user("staff1", role="staff")
    login(as_admin, "staff1")
    for params in (
        {},
        {"all_dates": "true"},
        {"date_from": "2026-12-01", "date_to": "2026-12-31"},
    ):
        response = as_admin.get("/api/reservations", params=params)
        assert response.status_code == 200, response.text
        assert [item["id"] for item in response.json()["items"]] == [morning["id"], night["id"]]
    # El detalle de otro dia si se abre; solo se limita el listado.
    assert as_admin.get(f"/api/reservations/{tomorrow['id']}").status_code == 200


def test_detail_and_404(as_staff: TestClient) -> None:
    assert as_staff.get("/api/reservations/999999").status_code == 404


def test_requires_session(client: TestClient) -> None:
    assert client.get("/api/reservations").status_code == 401
    assert client.get("/api/availability", params={"date": "2026-12-10"}).status_code == 401


def test_concurrent_creations_leave_one(engine: Engine) -> None:
    """CA-02 y B-24: dos creaciones a la vez por el mismo horario dejan una sola reserva.

    Usa conexiones reales que confirman, por eso limpia lo que crea al final.
    """
    with Session(engine) as setup:
        user = User(username="concurrencia", full_name="Prueba", password_hash="x", role="admin")
        customer = Customer(full_name="Cliente Carrera", phone="977000001")
        setup.add_all([user, customer])
        setup.commit()
        user_id, customer_id = user.id, customer.id
        court_id = setup.scalars(select(Court.id).order_by(Court.id)).first()

    payload = ReservationCreate(
        court_id=court_id,
        customer_id=customer_id,
        date=date(2030, 1, 15),
        start_time=time(19, 0),
        duration_minutes=60,
        price=Decimal("40.00"),
    )

    def attempt(_: int) -> str:
        with Session(engine) as session:
            actor = session.get(User, user_id)
            assert actor is not None
            try:
                service.create_reservation(session, actor, payload, now_local())
                session.commit()
                return "ok"
            except AppError as exc:
                session.rollback()
                return exc.code

    try:
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(attempt, range(4)))
        assert sorted(results) == ["SLOT_TAKEN", "SLOT_TAKEN", "SLOT_TAKEN", "ok"]
    finally:
        with Session(engine) as cleanup:
            ids = select(Reservation.id).where(Reservation.customer_id == customer_id)
            cleanup.execute(delete(Payment).where(Payment.reservation_id.in_(ids)))
            cleanup.execute(delete(Reservation).where(Reservation.customer_id == customer_id))
            cleanup.execute(delete(Customer).where(Customer.id == customer_id))
            cleanup.execute(delete(User).where(User.id == user_id))
            cleanup.commit()
