"""Disponibilidad del dia completo (SPEC-04 CA-06, CA-11, CA-13; ADR-18). Datos sinteticos."""

from datetime import datetime

import pytest
from fastapi.testclient import TestClient

from tests.conftest import LIMA


@pytest.fixture
def customer_id(as_staff: TestClient) -> int:
    response = as_staff.post(
        "/api/customers", json={"full_name": "Cliente Uno", "phone": "999000001"}
    )
    return response.json()["id"]


def reserve(client: TestClient, customer_id: int, day: str, start: str, minutes: int) -> dict:
    response = client.post(
        "/api/reservations",
        json={
            "customer_id": customer_id,
            "date": day,
            "start_time": start,
            "duration_minutes": minutes,
            "price": "40.00",
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def availability(client: TestClient, day: str = "2026-12-10") -> dict:
    response = client.get("/api/availability", params={"date": day})
    assert response.status_code == 200, response.text
    return response.json()


def slot(body: dict, start: str) -> dict:
    return next(s for s in body["slots"] if s["start_time"] == start)


def test_empty_day(as_staff: TestClient) -> None:
    body = availability(as_staff)
    assert body["slot_minutes"] == 30
    assert body["default_duration_minutes"] == 60
    assert body["hourly_rate"] == "40.00"
    assert "day_view_start" not in body
    assert len(body["slots"]) == 48  # 00:00 a 24:00 en bloques de 30 minutos
    assert body["slots"][0] == {
        "date": "2026-12-10",
        "start_time": "00:00",
        "end_time": "00:30",
        "is_free": True,
        "is_past": True,  # la hora fija de las pruebas es el mediodia
        "max_free_minutes": 1440,
        "reservation": None,
    }
    assert body["slots"][-1]["start_time"] == "23:30"
    assert body["slots"][-1]["end_time"] == "00:00"
    assert {s["date"] for s in body["slots"]} == {"2026-12-10"}
    assert body["reservations"] == []


def test_busy_slots_and_free_minutes(as_staff: TestClient, customer_id: int) -> None:
    """CA-06."""
    reservation = reserve(as_staff, customer_id, "2026-12-10", "19:00", 90)
    body = availability(as_staff)
    busy = [s["start_time"] for s in body["slots"] if not s["is_free"]]
    assert busy == ["19:00", "19:30", "20:00"]
    assert slot(body, "19:00")["reservation"] == {
        "id": reservation["id"],
        "customer_name": "Cliente Uno",
        "payment_status": "pending",
    }
    assert slot(body, "18:00")["max_free_minutes"] == 60
    assert slot(body, "18:30")["max_free_minutes"] == 30
    assert slot(body, "19:00")["max_free_minutes"] == 0
    assert slot(body, "20:30")["max_free_minutes"] == 1440


def test_cancelled_reservation_frees_slots(as_staff: TestClient, customer_id: int) -> None:
    reservation = reserve(as_staff, customer_id, "2026-12-10", "19:00", 60)
    as_staff.post(f"/api/reservations/{reservation['id']}/cancel", json={"reason": "No vino"})
    assert all(s["is_free"] for s in availability(as_staff)["slots"])


def test_morning_slots_are_part_of_the_day(as_staff: TestClient, customer_id: int) -> None:
    """CA-11: la mañana y la madrugada son bloques como cualquier otro (ADR-18)."""
    morning = reserve(as_staff, customer_id, "2026-12-10", "10:00", 60)
    dawn = reserve(as_staff, customer_id, "2026-12-10", "03:00", 60)
    body = availability(as_staff)
    busy = [s["start_time"] for s in body["slots"] if not s["is_free"]]
    assert busy == ["03:00", "03:30", "10:00", "10:30"]
    assert [r["id"] for r in body["reservations"]] == [dawn["id"], morning["id"]]
    assert body["reservations"][1]["start_time"] == "10:00"


def test_next_day_reservations_limit_the_last_slots(as_staff: TestClient, customer_id: int) -> None:
    """CA-13: lo de despues de medianoche es del dia siguiente, pero cuenta para el tiempo libre."""
    reservation = reserve(as_staff, customer_id, "2026-12-11", "01:00", 60)
    body = availability(as_staff)
    assert all(s["is_free"] for s in body["slots"])
    assert slot(body, "23:30")["max_free_minutes"] == 90
    assert [r["id"] for r in body["reservations"]] == [reservation["id"]]

    next_day = availability(as_staff, "2026-12-11")
    late = slot(next_day, "01:00")
    assert late["date"] == "2026-12-11"
    assert late["is_free"] is False
    assert late["reservation"]["id"] == reservation["id"]


def test_reservation_from_previous_night_blocks_early_slots(
    as_staff: TestClient, customer_id: int
) -> None:
    reservation = reserve(as_staff, customer_id, "2026-12-09", "23:00", 120)
    body = availability(as_staff)
    assert [s["start_time"] for s in body["slots"] if not s["is_free"]] == ["00:00", "00:30"]
    assert [r["id"] for r in body["reservations"]] == [reservation["id"]]


def test_past_slots(as_staff: TestClient, set_now) -> None:
    set_now(datetime(2026, 12, 10, 19, 10, tzinfo=LIMA))
    body = availability(as_staff)
    past = [s["start_time"] for s in body["slots"] if s["is_past"]]
    assert past[0] == "00:00"
    assert past[-1] == "18:30"
    assert slot(body, "19:00")["is_past"] is False


def test_invalid_date(as_staff: TestClient) -> None:
    response = as_staff.get("/api/availability", params={"date": "2026-13-01"})
    assert response.status_code == 400
    assert response.json()["code"] == "VALIDATION_ERROR"
