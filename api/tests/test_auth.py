"""SPEC-01 Autenticacion y sesion."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import create_session_token
from app.modules.users.models import User
from app.modules.users.service import create_superadmin
from tests.conftest import TEST_PASSWORD


def login(client: TestClient, username: str = "persona1", password: str = TEST_PASSWORD):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def test_login_returns_user_and_secure_cookie(client: TestClient, make_user) -> None:
    user = make_user()
    response = login(client)

    assert response.status_code == 200  # CA-01
    assert response.json() == {
        "id": user.id,
        "username": "persona1",
        "full_name": "Persona de Prueba",
        "role": "admin",
    }
    cookie = response.headers["set-cookie"].lower()
    assert cookie.startswith("session=")
    assert "httponly" in cookie
    assert "samesite=lax" in cookie
    assert "path=/api" in cookie
    assert "password_hash" not in response.text  # CA-05


def test_login_ignores_case_and_spaces_in_username(client: TestClient, make_user) -> None:
    make_user()
    assert login(client, username="  Persona1 ").status_code == 200


@pytest.mark.parametrize("case", ["wrong_password", "inactive", "unknown"])
def test_failed_login_always_gives_same_error(client: TestClient, make_user, case: str) -> None:
    make_user(is_active=case != "inactive")
    password = "otra-clave-999" if case == "wrong_password" else TEST_PASSWORD
    username = "nadie" if case == "unknown" else "persona1"

    response = login(client, username=username, password=password)

    assert response.status_code == 401  # CA-02
    assert response.json()["code"] == "INVALID_CREDENTIALS"
    assert "set-cookie" not in response.headers


def test_me_with_and_without_session(client: TestClient, make_user) -> None:
    make_user()
    no_session = client.get("/api/auth/me")
    assert no_session.status_code == 401  # CA-03
    assert no_session.json()["code"] == "NOT_AUTHENTICATED"

    login(client)
    response = client.get("/api/auth/me")
    assert response.status_code == 200
    assert response.json()["username"] == "persona1"


def test_deactivated_user_loses_session(client: TestClient, db: Session, make_user) -> None:
    user = make_user()
    login(client)
    user.is_active = False
    db.flush()

    assert client.get("/api/auth/me").status_code == 401  # CA-04


def test_tampered_or_foreign_token_is_rejected(client: TestClient, make_user) -> None:
    make_user()
    client.cookies.set("session", "no-es-un-jwt", domain="testserver", path="/api")
    assert client.get("/api/auth/me").status_code == 401

    token = create_session_token(999_999)
    client.cookies.set("session", token, domain="testserver", path="/api")
    assert client.get("/api/auth/me").status_code == 401


def test_logout_clears_cookie_even_without_session(client: TestClient, make_user) -> None:
    assert client.post("/api/auth/logout").status_code == 204

    make_user()
    login(client)
    response = client.post("/api/auth/logout")
    assert response.status_code == 204
    assert 'session=""' in response.headers["set-cookie"] or "max-age=0" in (
        response.headers["set-cookie"].lower()
    )
    assert client.get("/api/auth/me").status_code == 401


def test_invalid_body_gives_400_with_fixed_shape(client: TestClient) -> None:
    response = client.post("/api/auth/login", json={"username": "persona1"})
    assert response.status_code == 400
    body = response.json()
    assert body["code"] == "VALIDATION_ERROR"
    assert body["details"]["fields"][0]["field"] == "password"


def test_login_rejects_form_encoded_body(client: TestClient, make_user) -> None:
    """Una escritura exige JSON; un formulario de otro sitio no sirve (CSRF, api.md)."""
    make_user()
    response = client.post(
        "/api/auth/login", data={"username": "persona1", "password": TEST_PASSWORD}
    )
    assert response.status_code == 400


def test_create_superadmin_hashes_password(db: Session) -> None:
    user = create_superadmin(db, " Dev1 ", "Desarrollador Uno", "clave-larga-123")

    stored = db.scalars(select(User).where(User.id == user.id)).one()
    assert stored.username == "dev1"  # CA-06
    assert stored.role == "superadmin"
    assert stored.password_hash.startswith("$argon2")
    assert "clave-larga-123" not in stored.password_hash


def test_create_superadmin_rejects_duplicate_and_short_password(db: Session) -> None:
    create_superadmin(db, "dev1", "Desarrollador Uno", "clave-larga-123")
    with pytest.raises(AppError) as duplicate:
        create_superadmin(db, "DEV1", "Otro", "clave-larga-456")
    assert duplicate.value.code == "USERNAME_TAKEN"

    with pytest.raises(AppError) as short:
        create_superadmin(db, "dev2", "Otro", "corta")
    assert short.value.code == "VALIDATION_ERROR"
