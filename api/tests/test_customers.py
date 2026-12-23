"""Clientes y canchas (SPEC-03 CA-01 a CA-08, SPEC-08 CA-01). Datos sinteticos."""

from fastapi.testclient import TestClient

from tests.conftest import login


def new_customer(client: TestClient, name: str = "Cliente Uno", phone: str = "999000001") -> dict:
    response = client.post("/api/customers", json={"full_name": name, "phone": phone})
    assert response.status_code == 201, response.text
    return response.json()


def test_create_customer_normalizes_fields(as_staff: TestClient) -> None:
    response = as_staff.post(
        "/api/customers",
        json={"full_name": "  Ana   Lopez ", "phone": "999 000 002", "notes": "  "},
    )
    assert response.status_code == 201
    body = response.json()
    assert body["full_name"] == "Ana Lopez"
    assert body["phone"] == "999000002"
    assert body["notes"] is None


def test_duplicate_phone_returns_existing_id(as_staff: TestClient) -> None:
    """CA-01."""
    first = new_customer(as_staff)
    response = as_staff.post(
        "/api/customers", json={"full_name": "Otra Persona", "phone": "999000001"}
    )
    assert response.status_code == 409
    assert response.json()["code"] == "PHONE_TAKEN"
    assert response.json()["details"]["customer_id"] == first["id"]


def test_invalid_phone_is_rejected(as_staff: TestClient) -> None:
    for phone in ("12345678", "1234567890", "99900000a"):
        response = as_staff.post("/api/customers", json={"full_name": "Ana", "phone": phone})
        assert response.status_code == 400
        assert response.json()["code"] == "VALIDATION_ERROR"


def test_search_by_name_ignores_case(as_staff: TestClient) -> None:
    """CA-02."""
    new_customer(as_staff, "Juan Perez", "999000001")
    new_customer(as_staff, "JUAN PEREZ", "999000002")
    new_customer(as_staff, "Maria Diaz", "999000003")
    response = as_staff.get("/api/customers", params={"q": "juan"})
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert {c["full_name"] for c in body["items"]} == {"Juan Perez", "JUAN PEREZ"}


def test_search_by_phone(as_staff: TestClient) -> None:
    """CA-03."""
    customer = new_customer(as_staff, "Juan Perez", "999000001")
    new_customer(as_staff, "Maria Diaz", "988000002")
    response = as_staff.get("/api/customers", params={"q": "999000001"})
    assert [c["id"] for c in response.json()["items"]] == [customer["id"]]


def test_search_treats_wildcards_as_text(as_staff: TestClient) -> None:
    new_customer(as_staff, "Juan Perez", "999000001")
    assert as_staff.get("/api/customers", params={"q": "%"}).json()["total"] == 0


def test_pagination_shape(as_staff: TestClient) -> None:
    for i in range(3):
        new_customer(as_staff, f"Cliente {i}", f"99900000{i}")
    body = as_staff.get("/api/customers", params={"page": 2, "page_size": 2}).json()
    assert body["page"] == 2
    assert body["page_size"] == 2
    assert body["total"] == 3
    assert body["total_pages"] == 2
    assert len(body["items"]) == 1


def test_update_customer(as_staff: TestClient) -> None:
    customer = new_customer(as_staff)
    other = new_customer(as_staff, "Otro", "999000002")
    response = as_staff.patch(f"/api/customers/{customer['id']}", json={"notes": "Viene los lunes"})
    assert response.status_code == 200
    assert response.json()["notes"] == "Viene los lunes"
    response = as_staff.patch(f"/api/customers/{customer['id']}", json={"phone": other["phone"]})
    assert response.status_code == 409
    assert response.json()["details"]["customer_id"] == other["id"]
    assert as_staff.patch("/api/customers/999999", json={"notes": "x"}).status_code == 404


def test_requires_session(client: TestClient) -> None:
    """CA-04."""
    assert client.get("/api/customers").status_code == 401
    assert client.post("/api/customers", json={}).status_code == 401
    assert client.get("/api/customers/1").status_code == 401
    assert client.patch("/api/customers/1", json={}).status_code == 401
    assert client.delete("/api/customers/1").status_code == 401
    assert client.get("/api/courts").status_code == 401


def test_get_customer(as_staff: TestClient) -> None:
    """CA-05."""
    customer = new_customer(as_staff)
    response = as_staff.get(f"/api/customers/{customer['id']}")
    assert response.status_code == 200
    assert response.json() == customer
    response = as_staff.get("/api/customers/999999")
    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


def test_admin_deletes_customer_without_reservations(as_admin: TestClient) -> None:
    """CA-06."""
    customer = new_customer(as_admin)
    response = as_admin.delete(f"/api/customers/{customer['id']}")
    assert response.status_code == 204
    assert response.content == b""
    assert as_admin.get(f"/api/customers/{customer['id']}").status_code == 404
    assert as_admin.delete(f"/api/customers/{customer['id']}").status_code == 404


def test_cannot_delete_customer_with_reservations(as_admin: TestClient) -> None:
    """CA-07: tambien si la unica reserva esta anulada."""
    customer = new_customer(as_admin)
    reservation = as_admin.post(
        "/api/reservations",
        json={
            "customer_id": customer["id"],
            "date": "2026-12-10",
            "start_time": "19:00",
            "duration_minutes": 60,
            "price": "40.00",
        },
    )
    assert reservation.status_code == 201, reservation.text
    cancel = as_admin.post(
        f"/api/reservations/{reservation.json()['id']}/cancel", json={"reason": "Prueba"}
    )
    assert cancel.status_code == 200, cancel.text
    response = as_admin.delete(f"/api/customers/{customer['id']}")
    assert response.status_code == 409
    assert response.json()["code"] == "CUSTOMER_HAS_RESERVATIONS"
    assert as_admin.get(f"/api/customers/{customer['id']}").status_code == 200


def test_staff_cannot_delete_customer(client: TestClient, make_user, set_now) -> None:
    """CA-08."""
    make_user("staff1", role="staff")
    login(client, "staff1")
    customer = new_customer(client)
    response = client.delete(f"/api/customers/{customer['id']}")
    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"
    assert client.get(f"/api/customers/{customer['id']}").status_code == 200


def test_courts_include_rate(as_staff: TestClient) -> None:
    """SPEC-08 CA-01. Sin horario de atencion (ADR-18)."""
    courts = as_staff.get("/api/courts").json()
    assert courts == [
        {
            "id": courts[0]["id"],
            "name": "Cancha 1",
            "hourly_rate": "40.00",
            "slot_minutes": 30,
            "min_duration_minutes": 30,
            "default_duration_minutes": 60,
        }
    ]
