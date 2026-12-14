# Arquitectura del backend

## Capas (decidido)

- AR-01 Router (`router.py`): valida la entrada con el esquema, obtiene usuario y sesión por dependencias, llama al servicio y arma la respuesta. Sin reglas de negocio.
- AR-02 Servicio (`service.py`): reglas de negocio y permisos (API-05). No confirma: la ruta envuelve cada escritura en `unit_of_work(db)` (`app/core/db.py`), que confirma al final o deshace todo (API-07).
- AR-03 Modelo (`models.py`): tablas de SQLAlchemy. Sin reglas.
- AR-04 Esquemas (`schemas.py`): entrada y salida Pydantic. Nunca se devuelve un modelo tal cual (API-02).

## Estructura

Existente:

- `api/app/main.py`: crea la app y expone `GET /api/health`.
- `api/app/core/config.py`: `Settings` leído de `.env` o del entorno; convierte `postgresql://` al driver psycopg 3 (B-22).
- `api/app/core/db.py`: motor, `SessionLocal`, `Base` con convención de nombres y dependencia `get_db`.
- `api/app/core/db.py` también define `IdMixin` y `TimestampMixin`.
- `api/app/modules/{users,courts,customers,reservations}/models.py`: tablas; `api/app/models.py` las reúne para Alembic y pruebas.
- `api/migrations/`: Alembic; `env.py` importa `app.models` y toma la URL de `Settings` (o de `config.attributes["database_url"]` en pruebas). Migración inicial aplicada.
- `api/tests/conftest.py`: base de pruebas `TEST_DATABASE_URL` recreada con `alembic upgrade head`; cada prueba en una transacción revertida.
- `api/tests/test_health.py`, `api/tests/test_schema.py`.

- `app/core/security.py`: hash de contraseñas (pwdlib argon2) y JWT de sesión (PyJWT).
- `app/core/deps.py`: `DbSession`, `get_current_user`/`CurrentUser` (lee la cookie y comprueba que el usuario siga activo) y `require_roles(...)`.
- `app/core/errors.py`: `AppError(status, code, message, details)` y manejadores que devuelven `{code, message, details}` (API-03), incluido el de validación con 400 (B-27) y el de errores inesperados.
- `app/modules/auth/`: `router.py`, `schemas.py`, `service.py` (SPEC-01).
- `app/core/timezone.py`: zona del negocio, `now_local()`, `local_datetime()`, `to_local()` y la dependencia `Now` (hora inyectable en pruebas, P-24).
- `app/core/schemas.py`: `Money` (sale como `"80.00"`), `ClockTime` (`HH:MM`), textos opcionales, motivo, paginación (`Pagination`, `Page[T]`).
- `app/modules/users/`: comando `create-superadmin` y gestión por rol (SPEC-02).
- `app/modules/courts/`: canchas activas. El día completo de Lima se calcula con `day_bounds` en `app/core/timezone.py` (ADR-18).
- `app/modules/customers/`: clientes (SPEC-03).
- `app/modules/reservations/`: reservas y pagos en `service.py`, disponibilidad en `availability.py` (SPEC-04, SPEC-05).
- `app/modules/dashboard/`: Inicio (SPEC-06). `app/modules/reports/`: Excel (SPEC-07).
- `app/cli.py`: `create-superadmin`.
- `api/tests/`: una prueba por módulo (`test_auth`, `test_users`, `test_customers`, `test_reservations`, `test_availability`, `test_dashboard`, `test_reports`, `test_schema`). Fixtures `as_admin`, `as_staff` y `set_now` en `conftest.py`.


## Módulos (decidido)

- AR-05 `auth`: login, logout, sesión actual. SPEC-01.
- AR-06 `users`: gestión de usuarios y roles. SPEC-02.
- AR-07 `customers` y `courts`: clientes y canchas. SPEC-03.
- AR-08 `reservations`: reservas, disponibilidad del día y pagos (los pagos viven aquí porque no existen sin reserva). SPEC-04 y SPEC-05. La tarifa es un campo de `courts` (SPEC-08).
- AR-09 `dashboard` y `reports`: Inicio del día y Excel. SPEC-06 y SPEC-07.

## Flujo de una petición

Navegador, Caddy (`/api/*`), uvicorn, router, dependencia de sesión y rol, servicio (transacción), modelos, respuesta con esquema.

## Configuración

Variables en `api/.env.example` (existente): `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRE_HOURS`, `COOKIE_SECURE`, `BUSINESS_TIMEZONE`, `ENVIRONMENT`. En producción `/api/docs` se desactiva (BE-08).
