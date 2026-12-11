# Tecnologías del backend

Versiones existentes según `api/uv.lock` al 2026-12-09. La fuente es el lockfile; aquí se actualiza cuando cambia.

## Existente

- Python 3.13.15 (`api/.python-version`), gestor uv 0.12.
- fastapi 0.166.0 (starlette 1.10.0), uvicorn[standard] 0.56.0.
- pydantic 2.14.4, pydantic-settings 2.16.4.
- sqlalchemy 2.1.10 (modo síncrono), alembic 1.20.1, psycopg[binary] 3.3.10.
- pyjwt 2.15.1, pwdlib[argon2] 0.4.2.
- openpyxl 3.1.5.
- tzdata 2026.6 (zona America/Lima en Windows).
- Desarrollo: pytest 9.2.0, httpx2 2.18.1 (cliente de pruebas de Starlette), ruff 0.17.6.
- Base de datos: PostgreSQL de Railway (versión que entregue la plantilla, 16 o más) con `btree_gist`.

## Criterio para agregar una dependencia

- Preguntar al usuario y escribir un ADR (GEN-08).
- Que no duplique una existente (por ejemplo, no `requests` si ya hay `httpx2`; no `pandas` para el Excel).
- Mantenida, con versiones recientes y tamaño justificado.
- Se agrega con `uv add <paquete>` y se actualiza esta lista.
