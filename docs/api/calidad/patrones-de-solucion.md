# Patrones de solución del backend

## Método SDD

Ningún cambio de comportamiento entra sin spec; ninguna spec queda sin prueba.

1. Entiende: lee la spec y el código real de lo afectado.
2. Especifica: crea o actualiza la spec con CA-xx y el contrato.
3. Ubica la capa (`docs/api/arquitectura/README.md`).
4. Escribe una prueba con datos sintéticos que falle antes del cambio.
5. Haz el cambio más pequeño que la haga pasar, respetando `docs/api/reglas/REGLAS.md`.
6. Si cambió un modelo, genera la migración y revisa su SQL antes de aplicarla.
7. Verifica (IN-50).
8. Registra: spec, PEN, tarea, bitácora y, si aplica, B-xx, P-xx o ADR.

Si el usuario contradice el método, gana el usuario y se anota en la bitácora.

## Definición de terminado

- Spec con CA-xx y pruebas que los cubren.
- `uv run pytest`, `uv run ruff check .` y `uv run ruff format --check .` sin errores; `uv run alembic check` si hay base. Si algo no se ejecutó, se dice.
- Sin cambios de modelo sin migración.
- Contrato actualizado en `docs/api/arquitectura/api.md` si cambió.
- Spec, PEN, tarea y bitácora al día. B-xx, P-xx o ADR si aplica.
- Sin secretos ni datos reales.

## Recetas

- P-21 Agregar un endpoint: esquema en `schemas.py`, regla en `service.py`, ruta delgada en `router.py`, registrar el router en `app/main.py`, línea en el mapa de `api.md`, prueba por cada CA.
- P-22 Agregar un modelo: clase en `models.py` del módulo, importarlo en `migrations/env.py`, `uv run alembic revision --autogenerate -m "<tema>"`, revisar el archivo generado y `uv run alembic upgrade head --sql`.
- P-23 Agregar un error: código nuevo en `api.md`, `AppError` con ese código, mensaje en español, prueba que lo provoque. El front agrega su texto en `shared/i18n/es/errors.ts`.
- P-24 Probar con hora fija: inyectar `now_local` por dependencia y sobrescribirla en la prueba.
- P-25 Base para pruebas: PostgreSQL local o en Docker (`docker run -e POSTGRES_PASSWORD=... -p 5433:5432 postgres:17`), `DATABASE_URL` de pruebas en el entorno; cada prueba en una transacción que se revierte.
