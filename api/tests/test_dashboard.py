"""Inicio del dia de hoy, de 00:00 a 24:00 (SPEC-06 CA-01 a CA-05; DA-11, ADR-18). Datos
sinteticos."""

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


def test_late_evening_is_same_day(as_admin: TestClient, set_now) -> None:
    """CA-01: 23:30 de Lima (04:30 UTC del dia siguiente) es el dia de Lima."""
    set_now(at(10, 23, 30))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["date"] == "2026-12-10"
    assert body["now"] == "2026-12-10T23:30:00-05:00"
    assert "journey_start" not in body


def test_after_midnight_is_the_new_day(as_admin: TestClient, customer_id: int, set_now) -> None:
    """CA-04 y CA-05: desde las 00:00 ya es el dia nuevo, con su madrugada y su mañana."""
    evening = reserve(as_admin, customer_id, "2026-12-10", "20:00")
    dawn = reserve(as_admin, customer_id, "2026-12-11", "01:00")
    morning = reserve(as_admin, customer_id, "2026-12-11", "09:00")

    set_now(at(11, 0, 30))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["date"] == "2026-12-11"
    assert [r["id"] for r in body["reservations"]] == [dawn["id"], morning["id"]]
    assert evening["id"] not in [r["id"] for r in body["reservations"]]


def test_previous_night_is_not_counted_today(
    as_admin: TestClient, customer_id: int, set_now
) -> None:
    """Una reserva que empezo ayer y pasa la medianoche suma en ayer, pero ocupa la madrugada."""
    reserve(as_admin, customer_id, "2026-12-09", "23:00", duration_minutes=120)
    set_now(at(10, 0, 10))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["reservations"] == []
    assert body["totals"]["count"] == 0
    assert body["free_slots"][0]["start_time"] == "01:00"


def test_totals_only_for_today(as_admin: TestClient, customer_id: int, make_user) -> None:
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


def test_free_slots_are_ranges(as_admin: TestClient, customer_id: int, set_now) -> None:
    """SPEC-13: tramos libres seguidos que aun no terminaron, hasta la medianoche."""
    reserve(as_admin, customer_id, "2026-12-10", "19:00")
    set_now(at(10, 16, 10))
    body = as_admin.get("/api/dashboard/today").json()
    assert body["free_slots"] == [
        {"date": "2026-12-10", "start_time": "16:00", "end_time": "19:00"},
        {"date": "2026-12-10", "start_time": "20:00", "end_time": "00:00"},
    ]


def test_requires_session(client: TestClient) -> None:
    assert client.get("/api/dashboard/today").status_code == 401
