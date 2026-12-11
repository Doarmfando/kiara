"""Pruebas contra PostgreSQL real (BE-06, B-26), en la base TEST_DATABASE_URL.

Al iniciar la sesion de pruebas se borra el esquema public de esa base y se aplica
`alembic upgrade head`. Cada prueba corre en una transaccion que se revierte.
"""

from collections.abc import Iterator
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.orm import Session

from app.core.config import get_settings, to_sqlalchemy_url
from app.core.db import get_db
from app.core.security import hash_password
from app.core.timezone import get_now
from app.main import app
from app.modules.users.models import User

TEST_PASSWORD = "clave-segura-1"

API_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session")
def engine() -> Iterator[Engine]:
    url = get_settings().test_database_url
    if not url:
        pytest.skip("TEST_DATABASE_URL no configurada")
    if url == get_settings().database_url:
        pytest.exit("TEST_DATABASE_URL no puede ser la misma base que DATABASE_URL")

    test_engine = create_engine(to_sqlalchemy_url(url))
    with test_engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))

    cfg = Config(str(API_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(API_DIR / "migrations"))
    cfg.attributes["database_url"] = url
    command.upgrade(cfg, "head")

    yield test_engine
    test_engine.dispose()


@pytest.fixture
def db(engine: Engine) -> Iterator[Session]:
    with engine.connect() as conn:
        trans = conn.begin()
        session = Session(bind=conn, join_transaction_mode="create_savepoint")
        try:
            yield session
        finally:
            session.close()
            trans.rollback()


@pytest.fixture
def client(db: Session) -> Iterator[TestClient]:
    """Cliente HTTP que usa la sesion de prueba. https para que viaje la cookie Secure."""
    app.dependency_overrides[get_db] = lambda: db
    try:
        yield TestClient(app, base_url="https://testserver")
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def make_user(db: Session):
    """Crea un usuario. Confirma su punto de guardado para que un error en una ruta (que hace
    rollback) no lo borre; la transaccion externa igual se revierte al terminar la prueba."""

    def factory(username: str = "persona1", role: str = "admin", is_active: bool = True) -> User:
        user = User(
            username=username,
            full_name="Persona de Prueba",
            password_hash=hash_password(TEST_PASSWORD),
            role=role,
            is_active=is_active,
        )
        db.add(user)
        db.commit()
        return user

    return factory


# Hora fija para las pruebas (P-24): 10 de diciembre de 2026, 12:00 en Lima.
LIMA = ZoneInfo("America/Lima")
FIXED_NOW = datetime(2026, 12, 10, 12, 0, tzinfo=LIMA)


@pytest.fixture
def set_now(client: TestClient):
    """Fija la hora que ve la API. Por defecto FIXED_NOW; se puede cambiar dentro de la prueba."""

    def setter(value: datetime = FIXED_NOW) -> datetime:
        app.dependency_overrides[get_now] = lambda: value
        return value

    setter()
    return setter


def login(client: TestClient, username: str) -> TestClient:
    response = client.post(
        "/api/auth/login", json={"username": username, "password": TEST_PASSWORD}
    )
    assert response.status_code == 200, response.text
    return client


@pytest.fixture
def as_admin(client: TestClient, make_user, set_now) -> TestClient:
    make_user("admin1", role="admin")
    return login(client, "admin1")


@pytest.fixture
def as_staff(client: TestClient, make_user, set_now) -> TestClient:
    make_user("staff1", role="staff")
    return login(client, "staff1")
