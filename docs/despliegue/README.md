# Despliegue e instalación

## Local

- IN-01 Requisitos: Node 24+, pnpm por corepack (`corepack pnpm ...`, B-12), Python 3.13 vía uv, PostgreSQL 16+ con la extensión `btree_gist` (viene en el paquete estándar).
- IN-02 API: desde `api/`, `uv sync`, copiar `.env.example` a `.env`, `uv run alembic upgrade head`, `uv run uvicorn app.main:app --reload --port 8000`. Documentación interactiva en http://localhost:8000/api/docs.
- IN-03 Front: desde `front/`, `corepack pnpm install` y `corepack pnpm dev` (http://localhost:5173). Vite reenvía `/api` a http://localhost:8000; otro destino con `VITE_DEV_API_TARGET` en `front/.env.local`.
- IN-04 En local `COOKIE_SECURE=false` (B-29).
- IN-05 Instancia local existente (2026-12-10): PostgreSQL 17.11 con los programas de `C:\Program Files\PostgreSQL\17\bin`, carpeta de datos `$env:USERPROFILE\PostgreSQL\kiara`, puerto 5432, zona `America/Lima`, superusuario `atlas` (contraseña solo en `api/.env`). Bases: `kiara` (desarrollo, para DBeaver) y `kiara_test` (pytest la borra y recrea en cada corrida; no usarla para datos).
- IN-06 La instancia no es un servicio de Windows (se creó sin permisos de administrador): tras reiniciar la laptop hay que encenderla con `& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "$env:USERPROFILE\PostgreSQL\kiara" -l "$env:USERPROFILE\PostgreSQL\kiara\server.log" start`. Para que arranque sola, en una terminal de administrador: `& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" register -N postgresql-kiara -D "$env:USERPROFILE\PostgreSQL\kiara" -S auto` (B-33).
- IN-07 DBeaver: Host `localhost`, puerto `5432`, base `kiara`, usuario `atlas`, la contraseña de `api/.env`.

## Railway (decidido, ADR-07 y ADR-12; no desplegado aún, PEN-05)

Un proyecto con tres servicios conectados al mismo repositorio de GitHub:

- IN-10 `Postgres`: plantilla de PostgreSQL de Railway. Entrega `DATABASE_URL`.
- IN-11 `api`: Root Directory `/api`; usa `api/Dockerfile` y `api/railway.json`. Sin dominio público. `preDeployCommand` corre `alembic upgrade head`; healthcheck en `/api/health`. Escucha en `::` para la red privada (B-21).
- IN-12 `front`: Root Directory `/front`; usa `front/Dockerfile` (build con pnpm, servido con Caddy) y `front/railway.json`. Con dominio público (Settings, Networking, Generate Domain).
- IN-13 Watch Paths: `api/**` en `api` y `front/**` en `front`, para que un cambio en un lado no redespliegue el otro.

Variables de `api`:

- IN-20 `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (referencia; la URL interna de Railway).
- IN-21 `JWT_SECRET` = cadena aleatoria de 64 caracteres o más. Generada fuera del repositorio.
- IN-22 `PORT` = `8000` (fijo, para que `front` pueda referenciarlo).
- IN-23 `COOKIE_SECURE` = `true`, `BUSINESS_TIMEZONE` = `America/Lima`, `ENVIRONMENT` = `production`.

Variables de `front`:

- IN-30 `API_INTERNAL_URL` = `http://${{api.RAILWAY_PRIVATE_DOMAIN}}:${{api.PORT}}`.

Primer despliegue:

- IN-40 Subir el repositorio a GitHub, crear el proyecto, agregar Postgres, crear `api` y `front` desde el repositorio con su Root Directory, cargar variables, desplegar.
- IN-41 Usuarios iniciales: los crea la migración `6622c7e7a89b` (MD-11, ADR-17) al correr `alembic upgrade head`, en local y en el `preDeployCommand` de Railway. Antes de abrir el sistema al público, cambiar esas contraseñas por unas fuertes. Para otro superadmin: en local, desde `api/`, `uv run python -m app.cli create-superadmin --username <u> --full-name "<nombre>"`; en Railway, desde la consola del servicio `api`, `python -m app.cli create-superadmin ...`. La contraseña se pide en pantalla, nunca como argumento. Existente.
- IN-42 Comprobar: el dominio de `front` carga la app y `https://<dominio>/api/health` responde `{"status": "ok"}`.

## Comandos de verificación

- IN-50 API (desde `api/`): `uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`, `uv run alembic check` (sin migraciones faltantes; requiere base).
- IN-51 Front (desde `front/`): `corepack pnpm lint`, `corepack pnpm build`.
