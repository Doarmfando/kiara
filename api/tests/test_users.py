"""Gestion de usuarios (SPEC-02 CA-01 a CA-05; BE-24, BE-25). Datos sinteticos."""

from fastapi.testclient import TestClient

from tests.conftest import TEST_PASSWORD, login


def create(client: TestClient, username: str, role: str = "staff", password: str = TEST_PASSWORD):
    return client.post(
        "/api/users",
        json={
            "username": username,
            "full_name": "Persona Nueva",
            "role": role,
            "password": password,
        },
    )


def test_staff_gets_403_everywhere(as_staff: TestClient) -> None:
    """CA-01."""
    assert as_staff.get("/api/users").status_code == 403
    assert create(as_staff, "nuevo1").status_code == 403
    assert as_staff.patch("/api/users/1", json={"full_name": "X Y"}).status_code == 403
    assert as_staff.post("/api/users/1/password", json={"password": "x" * 8}).status_code == 403


def test_admin_does_not_see_superadmins(as_admin: TestClient, make_user) -> None:
    """CA-02."""
    hidden = make_user("oculto1", role="superadmin")
    body = as_admin.get("/api/users", params={"page_size": 100}).json()
    assert all(u["role"] != "superadmin" for u in body["items"])
    assert "admin1" in {u["username"] for u in body["items"]}
    assert as_admin.patch(f"/api/users/{hidden.id}", json={"full_name": "X Y"}).status_code == 404
    response = as_admin.post(f"/api/users/{hidden.id}/password", json={"password": "x" * 8})
    assert response.status_code == 404


def test_get_one_user(as_admin: TestClient, make_user) -> None:
    staff = make_user("trabajador1", role="staff")
    hidden = make_user("oculto1", role="superadmin")
    body = as_admin.get(f"/api/users/{staff.id}").json()
    assert (body["username"], body["role"], body["is_active"]) == ("trabajador1", "staff", True)
    assert as_admin.get(f"/api/users/{hidden.id}").status_code == 404
    assert as_admin.get("/api/users/999999").status_code == 404


def test_admin_creates_admin_and_staff_only(as_admin: TestClient) -> None:
    """CA-03."""
    staff = create(as_admin, "trabajador1", "staff")
    assert staff.status_code == 201, staff.text
    assert staff.json()["role"] == "staff"
    assert "password" not in staff.text and "password_hash" not in staff.text
    assert create(as_admin, "admin2", "admin").status_code == 201
    assert create(as_admin, "super2", "superadmin").status_code == 403
    response = as_admin.patch(f"/api/users/{staff.json()['id']}", json={"role": "superadmin"})
    assert response.status_code == 403


def test_admin_cannot_change_self(as_admin: TestClient) -> None:
    """CA-04."""
    me = as_admin.get("/api/auth/me").json()
    for change in ({"is_active": False}, {"role": "staff"}):
        response = as_admin.patch(f"/api/users/{me['id']}", json=change)
        assert response.status_code == 409
        assert response.json()["code"] == "CANNOT_CHANGE_SELF"
    response = as_admin.patch(f"/api/users/{me['id']}", json={"full_name": "Nombre Nuevo"})
    assert response.status_code == 200
    assert response.json()["full_name"] == "Nombre Nuevo"


def test_deactivated_user_cannot_log_in(as_admin: TestClient, client: TestClient) -> None:
    """CA-05."""
    staff = create(as_admin, "trabajador1").json()
    assert as_admin.patch(f"/api/users/{staff['id']}", json={"is_active": False}).status_code == 200
    response = client.post(
        "/api/auth/login", json={"username": "trabajador1", "password": TEST_PASSWORD}
    )
    assert response.status_code == 401


def test_username_rules(as_admin: TestClient) -> None:
    assert create(as_admin, "trabajador1").status_code == 201
    duplicate = create(as_admin, "Trabajador1")
    assert duplicate.status_code == 409
    assert duplicate.json()["code"] == "USERNAME_TAKEN"
    assert create(as_admin, "a b").status_code == 400
    assert create(as_admin, "trabajador2", password="corta").status_code == 400


def test_set_password(as_admin: TestClient, client: TestClient) -> None:
    staff = create(as_admin, "trabajador1").json()
    url = f"/api/users/{staff['id']}/password"
    assert as_admin.post(url, json={"password": "corta"}).status_code == 400
    assert as_admin.post(url, json={"password": "otra-clave-9"}).status_code == 204
    response = client.post(
        "/api/auth/login", json={"username": "trabajador1", "password": "otra-clave-9"}
    )
    assert response.status_code == 200


def test_superadmin_manages_superadmins(client: TestClient, make_user, set_now) -> None:
    make_user("super1", role="superadmin")
    login(client, "super1")
    assert create(client, "super2", "superadmin").status_code == 201
    roles = {u["role"] for u in client.get("/api/users", params={"page_size": 100}).json()["items"]}
    assert "superadmin" in roles


def test_filters(as_admin: TestClient) -> None:
    active = create(as_admin, "trabajador1").json()
    inactive = create(as_admin, "trabajador2").json()
    as_admin.patch(f"/api/users/{inactive['id']}", json={"is_active": False})
    ids = [u["id"] for u in as_admin.get("/api/users", params={"q": "trabajador"}).json()["items"]]
    assert set(ids) == {active["id"], inactive["id"]}
    body = as_admin.get("/api/users", params={"q": "trabajador", "is_active": False}).json()
    assert [u["id"] for u in body["items"]] == [inactive["id"]]
