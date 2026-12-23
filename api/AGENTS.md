# AGENTS.md: kiara (backend y API)

## Proyecto

- Qué es: API para registrar clientes, reservas sin cruces de horario, pagos y reportes Excel de una cancha de grass.
- Quién lo usa: superadmin (desarrolladores), administrador (dueña) y trabajador.
- Fuente de verdad de los datos: esta base de datos PostgreSQL.
- Stack: Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2 (síncrono), Alembic, psycopg 3, uv. Versiones en `docs/api/tecnologias/README.md`.
- Estado al 2026-12-13: `GET /api/health`; modelos y migración inicial aplicada en la base local `kiara` (PEN-06); autenticación por cookie y comando `create-superadmin` (PEN-07); usuarios iniciales en la migración `6622c7e7a89b` (ADR-17). Todos los endpoints de `docs/api/arquitectura/api.md` implementados (PEN-10, PEN-11 y la parte API de PEN-13 a PEN-15), 103 pruebas contra `kiara_test`. Día de 24 horas sin jornada (ADR-18, migración `5b960a25f266`) y listado del trabajador solo de hoy (BE-29). El 2026-12-22, ver y borrar clientes (BE-30): 107 pruebas. Si `localhost:5432` rechaza la contraseña, ver B-38. Detalle en `docs/bitacora/README.md`.

## Rol

Actúa como desarrollador senior y arquitecto de este proyecto. Prioriza exactitud, trazabilidad y cambios pequeños que se puedan verificar. No agregues funciones, abstracciones ni refactorizaciones que la tarea no pida. No muevas, renombres ni reorganices archivos sin pedido explícito.

## Al empezar cada sesión

1. `docs/README.md`, `docs/bitacora/README.md` y `docs/roadmap/tareas-en-curso.md` (anota cada pedido nuevo con su frase exacta antes de trabajarlo).
2. Lo específico de la tarea:
   - comportamiento esperado: `docs/api/specs/`
   - reglas de código: `docs/api/reglas/REGLAS.md` y `docs/reglas/REGLAS.md`
   - capas y módulos: `docs/api/arquitectura/README.md`
   - contrato de la API: `docs/api/arquitectura/api.md`
   - modelos y migraciones: `docs/api/_base_de_datos.md`
   - dependencias: `docs/api/tecnologias/README.md`
   - fallos conocidos: `docs/api/calidad/fallos-y-trampas.md`
   - método y recetas: `docs/api/calidad/patrones-de-solucion.md`
3. Abre los archivos afectados. No supongas que lo marcado como "decidido" o "propuesto" ya existe.

Si la documentación contradice al código, manda el código: corrige la doc y anótalo en la bitácora.

## Si el usuario pregunta qué sigue

Responde con `docs/roadmap/README.md` (PEN-xx) en orden de prioridad. Uno nuevo se agrega allí con su ID antes de trabajarlo.

## Método SDD

Ningún cambio de comportamiento entra sin spec; ninguna spec queda sin prueba. Pasos en `docs/api/calidad/patrones-de-solucion.md`. Si el usuario contradice el método, gana el usuario y se anota en la bitácora.

## Reglas permanentes

- Secretos solo en `api/.env` o en variables de Railway. Nunca en código, docs, logs, respuestas, commits ni chat.
- Sin datos reales: roles y datos sintéticos (`persona1@example.com`, `999000001`).
- Toda regla de negocio y todo permiso se valida aquí, aunque el front también los muestre.
- Toda entrada y salida pasa por un esquema Pydantic.
- Montos con `Decimal` y `numeric(10,2)`; fechas con zona, hora de negocio America/Lima.
- Una migración aplicada no se edita.
- Ninguna dependencia nueva sin preguntar y sin ADR.
- Negocio: BE-20 a BE-29 en `docs/api/reglas/REGLAS.md` (sin cruces, pasos de 30 minutos, anulación, pagos, permisos por rol, precio libre, día de 24 horas, listado del trabajador).
- `TEST_DATABASE_URL` apunta solo a `kiara_test`: pytest borra su esquema (B-34).

## Arquitectura de la API (resumen; fuente en `docs/api/reglas/REGLAS.md`)

API-01 capas (router, servicio, modelo); API-02 esquemas de entrada y salida; API-03 errores `{code, message, details}`; API-04 códigos HTTP; API-05 permisos en el servicio; API-06 paginación (`page_size` máximo 100); API-07 transacciones y autoría; API-08 UTC en base, Lima en la API; API-09 sin N+1; API-10 cambios de contrato primero en la spec; API-11 cookie HttpOnly con JWT.

## Dónde está cada cosa

- `app/main.py`: app y registro de routers.
- `app/core/`: `config.py` (Settings), `db.py` (motor, sesión, Base, mixins), `errors.py` (`AppError`), `security.py` (argon2, JWT), `deps.py` (`DbSession`, `CurrentUser`, `require_roles`). Decidido: `timezone.py`.
- `app/cli.py`: `create-superadmin`.
- `app/serve.py`: arranque en Railway, IPv4 e IPv6 a la vez (B-35). En local se sigue usando `uvicorn --reload`.
- `app/modules/<modulo>/`: `router.py`, `schemas.py`, `service.py`, `models.py`. Módulos: auth, users, customers, courts, reservations, dashboard, reports.
- `migrations/`: Alembic. `tests/`: pruebas por módulo.

## Entorno

- Windows con PowerShell en desarrollo; Linux en Railway.
- Desde `api/`: `uv sync`; los comandos con `uv run ...` (no hace falta activar el entorno).
- Puertos: API 8000, front 5173.
- Finales de línea: LF.

## Verificación

Desde `api/`:

- `uv run pytest`
- `uv run ruff check .`
- `uv run ruff format --check .`
- `uv run alembic check` (requiere base; si no hay, decirlo)

Si un comando no se pudo ejecutar, dilo. No inventes resultados.

## Forma de trabajo

- Respuestas cortas, simples y sin jerga; sin códigos internos ni nombres de archivos salvo que el usuario los pida (GEN-12). Mensajes de error con palabras del día a día (GEN-11).
- No levantes servidores, bases de prueba ni demos si no se pide. Verifica con comandos.
- No crees ramas sin preguntar. Commit y push solo cuando el usuario lo pida, nunca con `.env`.
- Docs cortos; al terminar, actualiza solo lo necesario.
- Código en inglés; docs, conversación y textos visibles en español. Sin emojis.

## Definición de terminado

En `docs/api/calidad/patrones-de-solucion.md`.
