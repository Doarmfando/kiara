# Fallos y trampas del backend

Previstas salvo que se indique confirmada.

### B-21 El front recibe 502 y la API está arriba en Railway

Causa: la red privada de Railway puede resolver por IPv6 y uvicorn escucha solo en `0.0.0.0`.
Solución: escuchar en IPv4 e IPv6 a la vez con `app/serve.py` (B-35). `--host ::` solo no basta.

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

### B-38 `password authentication failed for user "atlas"` en `localhost:5432`, o `pg_ctl` dice "otro servidor puede estar en ejecución"

Confirmada el 2026-12-22.
Causa: en la laptop hay además un PostgreSQL 17 instalado como servicio de Windows (`postgresql-x64-17`, carpeta `C:\Program Files\PostgreSQL\17\data`, inicio automático). Arranca solo con Windows y ocupa el puerto 5432, así que la instancia `kiara` no puede encenderse y la API y DBeaver entran a ese otro servidor, que no tiene el usuario `atlas` ni las bases del proyecto.
Solución definitiva (la decide el usuario, necesita terminal de administrador): detener ese servicio y ponerlo en inicio manual si no se usa, o cambiarle el puerto. Mientras tanto: encender `kiara` en otro puerto con `-o "-p 5433"` en el comando de IN-06 y apuntar `DATABASE_URL` y `TEST_DATABASE_URL` a 5433 solo en la terminal (variables de entorno, sin tocar `api/.env`). DBeaver también tendría que usar 5433.

### B-34 Las pruebas borran datos

Causa: `tests/conftest.py` borra el esquema de `TEST_DATABASE_URL` al iniciar.
Solución: `TEST_DATABASE_URL` siempre apunta a `kiara_test`, nunca a `kiara` ni a Railway. El conftest se detiene si ambas URL son iguales.

### B-35 En Railway la API arranca, pero "Healthcheck failed!" ("service unavailable")

Confirmada el 2026-12-14.
Causa: con `uvicorn --host ::`, asyncio y uvloop activan `IPV6_V6ONLY` y la API escucha solo en IPv6. El chequeo de salud y el proxy de Railway llegan por IPv4 (`100.64.0.x`). No aparece ningún `GET /api/health` en los logs.
Solución: `api/app/serve.py` abre un socket de doble pila (`socket.create_server(..., dualstack_ipv6=True)`) y se lo pasa a `uvicorn.Server.run(sockets=[...])`; el Dockerfile arranca con `python -m app.serve`.

### B-36 Railway no lee `railway.json` en servicios nuevos

Confirmada el 2026-12-14.
Causa: Config as Code quedó obsoleto; solo sigue para servicios que ya lo usaban, hasta el 2027-01-01.
Solución: la configuración de cada servicio vive en Railway (IN-12). Desde la CLI, sin terminal interactiva, `railway environment edit` ignora `--service-config` ("No changes to apply"); hay que pasarle el JSON por la entrada estándar.

### B-37 Tras un push, el despliegue queda en "NEEDS_APPROVAL" y no arranca

Confirmada el 2026-12-14.
Causa: el autor del commit en GitHub no es miembro del espacio de trabajo de Railway; Railway pide aprobación.
Solución: aprobarlo en el panel de Railway (lo hace una persona), o invitar a ese usuario de GitHub al espacio de trabajo para que no vuelva a pasar.

### B-32 `ModuleNotFoundError: No module named 'app'` al correr pytest

Confirmada el 2026-12-09.
Causa: el proyecto no es un paquete instalable (`[tool.uv] package = false`).
Solución: `pythonpath = ["."]` en `[tool.pytest.ini_options]` (existente).
