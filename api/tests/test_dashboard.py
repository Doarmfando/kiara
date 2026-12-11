"""Inicio de la jornada en curso (SPEC-06 CA-01 a CA-05; DA-11, BE-28). Datos sinteticos."""

from datetime import datetime

import pytest
from fastapi.testclient import TestClient

from tests.conftest import LIMA, login


@pytest.fixture
def customer_id(as_admin: TestClient) -> int:
    response = as_admin.post(
        "/api/customers", json={"full_name": "Cliente Uno", "phone": "999000001"}
    )
    return response.json()["id"]


def reserve(client: TestClient, customer_id: int, day: str, start: str, **extra) -> dict:
    response = client.post(
        "/api/reservations",
        json={
            "customer_id": customer_id,
            "date": day,
            "start_time": start,
            "duration_minutes": 60,
            "price": "40.00",
            **extra,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def at(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 12, day, hour, minute, tzinfo=LIMA)


def test_late_evening_is_same_journey(as_admin: TestClient, set_now) -> None:
    """CA-01: 23:30 de Lima (04:30 UTC del dia siguiente) es la jornada del dia en Lima."""
    set_now(at(10, 23, 30))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["date"] == "2026-12-10"
    assert body["now"] == "2026-12-10T23:30:00-05:00"


def test_after_midnight_is_previous_journey(
    as_admin: TestClient, customer_id: int, set_now
) -> None:
    """CA-04 y CA-05."""
    evening = reserve(as_admin, customer_id, "2026-12-10", "20:00")
    late = reserve(as_admin, customer_id, "2026-12-11", "01:00")
    next_day = reserve(as_admin, customer_id, "2026-12-11", "18:00")

    set_now(at(11, 1, 0))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["date"] == "2026-12-10"
    assert [r["id"] for r in body["reservations"]] == [evening["id"], late["id"]]

    set_now(at(11, 3, 0))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["date"] == "2026-12-11"
    assert next_day["id"] in [r["id"] for r in body["reservations"]]


def test_totals_only_for_current_journey(as_admin: TestClient, customer_id: int, make_user) -> None:
    """CA-02 y CA-03: mismos totales para trabajador y administrador; ayer y anuladas no suman."""
    reserve(
        as_admin,
        customer_id,
        "2026-12-09",
        "19:00",
        initial_payment={"amount": "40", "method": "cash"},
    )
    reserve(
        as_admin,
        customer_id,
        "2026-12-10",
        "18:00",
        initial_payment={"amount": "40", "method": "yape"},
    )
    reserve(
        as_admin,
        customer_id,
        "2026-12-10",
        "19:00",
        initial_payment={"amount": "15", "method": "cash"},
    )
    cancelled = reserve(as_admin, customer_id, "2026-12-10", "21:00")
    as_admin.post(f"/api/reservations/{cancelled['id']}/cancel", json={"reason": "No vino"})

    admin_body = as_admin.get("/api/dashboard/today").json()
    assert admin_body["totals"] == {
        "count": 2,
        "price_total": "80.00",
        "paid_yape": "40.00",
        "paid_cash": "15.00",
        "balance_total": "25.00",
    }
    assert cancelled["id"] not in [r["id"] for r in admin_body["reservations"]]

    make_user("staff1", role="staff")
    login(as_admin, "staff1")
    assert as_admin.get("/api/dashboard/today").json()["totals"] == admin_body["totals"]


def test_free_slots(as_admin: TestClient, customer_id: int, set_now) -> None:
    reserve(as_admin, customer_id, "2026-12-10", "19:00")
    set_now(at(10, 16, 10))
    body = as_admin.get("/api/dashboard/today").json()
    starts = [s["start_time"] for s in body["free_slots"]]
    assert starts[:2] == ["16:00", "16:30"]  # 15:00 a 16:00 ya pasaron
    assert "19:00" not in starts and "19:30" not in starts
    assert body["free_slots"][-1] == {
        "date": "2026-12-11",
        "start_time": "01:30",
        "end_time": "02:00",
    }


def test_requires_session(client: TestClient) -> None:
    assert client.get("/api/dashboard/today").status_code == 401
