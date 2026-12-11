# Fallos y trampas del backend

Previstas salvo que se indique confirmada.

### B-21 El front recibe 502 y la API está arriba en Railway

Causa: la red privada de Railway puede resolver por IPv6 y uvicorn escucha solo en `0.0.0.0`.
Solución: `--host ::` (ya en `api/Dockerfile`).

### B-22 `ModuleNotFoundError: No module named 'psycopg2'`

Causa: `DATABASE_URL` de Railway empieza con `postgresql://` y SQLAlchemy asume psycopg2.
Solución: `Settings.sqlalchemy_url` cambia el prefijo a `postgresql+psycopg://` (existente en `app/core/config.py`).

### B-23 (confirmada el 2026-12-10: autogenerate sí dibujó la exclusión, pero sin la extensión) Autogenerate no crea la restricción de exclusión o falla con `data type bigint has no default operator class for access method "gist"`

Causa: falta `btree_gist`, y Alembic no detecta bien `ExcludeConstraint`.
Solución: en la migración, `op.execute("CREATE EXTENSION IF NOT EXISTS btree_gist")` antes de crear la tabla, y la restricción escrita a mano. Revisar el SQL con `alembic upgrade head --sql`.

### B-24 Error 500 con `ExclusionViolation` al reservar

Causa: el `IntegrityError` con `sqlstate 23P01` no se traduce.
Solución: capturarlo en el servicio y lanzar 409 `SLOT_TAKEN`.

### B-25 Una reserva aparece un día antes o cinco horas corrida

Causa: `datetime` sin zona o convertido con la zona del servidor (UTC en Railway).
Solución: BE-03 y `app/core/timezone.py`. En pruebas, fijar la hora con una función inyectable, no con la zona del sistema.

### B-26 Las pruebas pasan pero en producción se cruzan horarios

Causa: pruebas con SQLite, que ignora `EXCLUDE` y `tstzrange`.
Solución: pruebas contra PostgreSQL (BE-06).

### B-27 FastAPI responde 422 en lugar de 400

Causa: manejador por defecto de `RequestValidationError`.
Solución: manejador propio en `app/core/errors.py` con 400 `VALIDATION_ERROR` y `details` por campo.

### B-28 `TypeError: Excel does not support timezones in datetimes`

Causa: openpyxl no acepta `datetime` con zona.
Solución: convertir a hora de Lima y quitar `tzinfo` antes de escribir.

### B-29 El login responde 200 pero la sesión no queda en local

Causa: cookie `Secure` en `http://localhost`.
Solución: `COOKIE_SECURE=false` solo en el `.env` local.

### B-30 El despliegue se cancela en "Pre-deploy"

Causa: `alembic upgrade head` falló (migración con error o `DATABASE_URL` sin cargar).
Solución: revisar los logs del despliegue; corregir con una migración nueva (MD-71).

### B-31 Aviso `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated`

Confirmada el 2026-12-09.
Causa: Starlette 1.x usa `httpx2` para `TestClient`.
Solución: dependencia de desarrollo `httpx2` en lugar de `httpx` (existente).

### B-33 `Connection refused` en `localhost:5432` (DBeaver o la API)

Confirmada el 2026-12-10.
Causa: la instancia local no es un servicio de Windows y no arranca sola al reiniciar.
Solución: encenderla con el comando de IN-06, o registrarla como servicio desde una terminal de administrador. Si el servicio corre con otra cuenta, esa cuenta necesita permisos sobre la carpeta de datos.

### B-34 Las pruebas borran datos

Causa: `tests/conftest.py` borra el esquema de `TEST_DATABASE_URL` al iniciar.
Solución: `TEST_DATABASE_URL` siempre apunta a `kiara_test`, nunca a `kiara` ni a Railway. El conftest se detiene si ambas URL son iguales.

### B-32 `ModuleNotFoundError: No module named 'app'` al correr pytest

Confirmada el 2026-12-09.
Causa: el proyecto no es un paquete instalable (`[tool.uv] package = false`).
Solución: `pythonpath = ["."]` en `[tool.pytest.ini_options]` (existente).
