"""Reporte Excel (SPEC-07 CA-01 a CA-08). Datos sinteticos."""

from datetime import datetime
from io import BytesIO

import pytest
from fastapi.testclient import TestClient
from openpyxl import load_workbook

URL = "/api/reports/reservations.xlsx"


@pytest.fixture
def customer_id(as_admin: TestClient) -> int:
    response = as_admin.post(
        "/api/customers", json={"full_name": "Cliente Uno", "phone": "099000001"}
    )
    return response.json()["id"]


def reserve(client: TestClient, customer_id: int, day: str, start: str, **extra) -> dict:
    response = client.post(
        "/api/reservations",
        json={
            "customer_id": customer_id,
            "date": day,
            "start_time": start,
            "duration_minutes": 90,
            "price": "60.00",
            **extra,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def sheet_rows(response) -> list[tuple]:
    assert response.status_code == 200, response.text
    workbook = load_workbook(BytesIO(response.content))
    assert workbook.sheetnames == ["Reservas"]
    return list(workbook["Reservas"].iter_rows(values_only=True))


def test_staff_gets_403(as_staff: TestClient) -> None:
    """CA-01."""
    assert as_staff.get("/api/reports/columns").status_code == 403
    assert as_staff.get(URL).status_code == 403


def test_columns_endpoint(as_admin: TestClient) -> None:
    columns = as_admin.get("/api/reports/columns").json()
    assert columns[0] == {"key": "date", "label": "Fecha", "default": True}
    assert [c["key"] for c in columns if not c["default"]] == [
        "paid_yape",
        "paid_cash",
        "notes",
        "status",
        "cancel_reason",
        "created_by",
    ]


def test_default_columns_and_values(as_admin: TestClient, customer_id: int) -> None:
    """CA-02, CA-05 y CA-07."""
    reserve(
        as_admin,
        customer_id,
        "2026-12-09",
        "19:00",
        initial_payment={"amount": "20", "method": "yape"},
    )
    response = as_admin.get(URL)
    assert response.headers["content-type"].startswith(
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    assert 'filename="reservas_todo.xlsx"' in response.headers["content-disposition"]
    rows = sheet_rows(response)
    assert rows[0] == (
        "Fecha",
        "Hora inicio",
        "Hora fin",
        "Duración",
        "Cliente",
        "Teléfono",
        "Monto",
        "Pagado",
        "Saldo",
        "Método de pago",
        "Estado de pago",
    )
    assert rows[1] == (
        datetime(2026, 12, 9),
        "19:00",
        "20:30",
        "1 h 30 min",
        "Cliente Uno",
        "099000001",
        60,
        20,
        40,
        "Yape",
        "Adelanto",
    )


def test_chosen_columns(as_admin: TestClient, customer_id: int) -> None:
    """CA-03."""
    reserve(as_admin, customer_id, "2026-12-09", "19:00")
    rows = sheet_rows(as_admin.get(URL, params={"columns": "customer,price"}))
    assert rows == [("Cliente", "Monto"), ("Cliente Uno", 60)]


def test_plain_format(as_admin: TestClient, customer_id: int) -> None:
    """CA-04."""
    reserve(as_admin, customer_id, "2026-12-09", "19:00")
    workbook = load_workbook(BytesIO(as_admin.get(URL).content))
    sheet = workbook["Reservas"]
    for row in sheet.iter_rows():
        for cell in row:
            assert not cell.font.b
            assert cell.fill.fill_type is None
            assert cell.border.left.style is None and cell.border.bottom.style is None
    assert sheet.auto_filter.ref is None
    assert not sheet.merged_cells.ranges
    assert sheet["A2"].number_format == "dd/mm/yyyy"
    assert sheet["G2"].number_format == "0.00"


def test_cancelled_hidden_by_default(as_admin: TestClient, customer_id: int) -> None:
    """CA-06."""
    reserve(as_admin, customer_id, "2026-12-09", "19:00")
    cancelled = reserve(as_admin, customer_id, "2026-12-10", "19:00")
    as_admin.post(f"/api/reservations/{cancelled['id']}/cancel", json={"reason": "No vino"})
    assert len(sheet_rows(as_admin.get(URL))) == 2
    rows = sheet_rows(
        as_admin.get(URL, params={"include_cancelled": "true", "columns": "date,status"})
    )
    assert [r[1] for r in rows[1:]] == ["Reservada", "Anulada"]


def test_date_range(as_admin: TestClient, customer_id: int) -> None:
    reserve(as_admin, customer_id, "2026-12-09", "19:00")
    reserve(as_admin, customer_id, "2026-12-10", "19:00")
    response = as_admin.get(
        URL, params={"date_from": "2026-12-10", "date_to": "2026-12-10", "columns": "date"}
    )
    assert (
        'filename="reservas_2026-12-10_2026-12-10.xlsx"' in response.headers["content-disposition"]
    )
    assert sheet_rows(response) == [("Fecha",), (datetime(2026, 12, 10),)]
    empty = as_admin.get(URL, params={"date_from": "2027-01-01", "columns": "date"})
    assert sheet_rows(empty) == [("Fecha",)]
    bad = as_admin.get(URL, params={"date_from": "2026-12-11", "date_to": "2026-12-10"})
    assert bad.status_code == 400
    assert bad.json()["code"] == "INVALID_DATE_RANGE"


def test_invalid_columns(as_admin: TestClient) -> None:
    """CA-08."""
    for value in ("foo", "", "customer,foo"):
        response = as_admin.get(URL, params={"columns": value})
        assert response.status_code == 400
        assert response.json()["code"] == "INVALID_COLUMNS"
