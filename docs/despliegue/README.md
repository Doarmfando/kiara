# Despliegue e instalación

## Local

- IN-01 Requisitos: Node 24+, pnpm por corepack (`corepack pnpm ...`, B-12), Python 3.13 vía uv, PostgreSQL 16+ con la extensión `btree_gist` (viene en el paquete estándar).
- IN-02 API: desde `api/`, `uv sync`, copiar `.env.example` a `.env`, `uv run alembic upgrade head`, `uv run uvicorn app.main:app --reload --port 8000`. Documentación interactiva en http://localhost:8000/api/docs.
- IN-03 Front: desde `front/`, `corepack pnpm install` y `corepack pnpm dev` (http://localhost:5173). Vite reenvía `/api` a http://localhost:8000; otro destino con `VITE_DEV_API_TARGET` en `front/.env.local`.
- IN-04 En local `COOKIE_SECURE=false` (B-29).
- IN-05 Instancia local existente (2026-12-10): PostgreSQL 17.11 con los programas de `C:\Program Files\PostgreSQL\17\bin`, carpeta de datos `$env:USERPROFILE\PostgreSQL\kiara`, puerto 5432, zona `America/Lima`, superusuario `atlas` (contraseña solo en `api/.env`). Bases: `kiara` (desarrollo, para DBeaver) y `kiara_test` (pytest la borra y recrea en cada corrida; no usarla para datos).
- IN-06 La instancia no es un servicio de Windows (se creó sin permisos de administrador): tras reiniciar la laptop hay que encenderla con `& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "$env:USERPROFILE\PostgreSQL\kiara" -l "$env:USERPROFILE\PostgreSQL\kiara\server.log" start`. Para que arranque sola, en una terminal de administrador: `& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" register -N postgresql-kiara -D "$env:USERPROFILE\PostgreSQL\kiara" -S auto` (B-33).
- IN-07 DBeaver: Host `localhost`, puerto `5432`, base `kiara`, usuario `atlas`, la contraseña de `api/.env`.

## Railway (ADR-07 y ADR-12; PEN-05)

Proyecto `kiara` creado el 2026-12-14 en el espacio de trabajo del usuario, entorno `production`, región US West. Tres servicios; `api` y `front` conectados al repositorio de GitHub, rama `main`:

- IN-10 `Postgres`: plantilla de PostgreSQL de Railway, con volumen. Entrega `DATABASE_URL`. Sin acceso público.
- IN-11 `api`: Root Directory `/api`, Dockerfile. Sin dominio público. `preDeployCommand` corre `alembic upgrade head`; healthcheck en `/api/health`. Escucha en IPv4 e IPv6 a la vez con `app/serve.py` (B-21, B-35).
- IN-12 `front`: Root Directory `/front`, Dockerfile (build con pnpm, servido con Caddy en el puerto 8080). Con dominio de Railway (`railway domain --service front --port 8080`).
- IN-13 Watch Paths: `/api/**` en `api` y `/front/**` en `front`, para que un cambio en un lado no redespliegue el otro.
- IN-14 Railway ya no lee `api/railway.json` ni `front/railway.json` en servicios nuevos (B-36): todo lo anterior está cargado en la configuración de cada servicio en Railway. Los dos archivos quedan solo como referencia. Para cambiarla desde la CLI: `railway environment config --json` para verla y, para editarla, un JSON por la entrada estándar de `railway environment edit` (B-36).

Variables de `api`:

- IN-20 `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (referencia; la URL interna de Railway).
- IN-21 `JWT_SECRET` = cadena aleatoria de 64 caracteres o más. Generada fuera del repositorio y cargada directo en Railway, sin mostrarla.
- IN-22 `PORT` = `8000` (fijo, para que `front` pueda referenciarlo).
- IN-23 `COOKIE_SECURE` = `true`, `BUSINESS_TIMEZONE` = `America/Lima`, `ENVIRONMENT` = `production`.

Variables de `front`:

- IN-30 `API_INTERNAL_URL` = `http://${{api.RAILWAY_PRIVATE_DOMAIN}}:${{api.PORT}}`.

Primer despliegue:

- IN-40 Subir el repositorio a GitHub, crear el proyecto, agregar Postgres, crear `api` y `front` desde el repositorio con su Root Directory, cargar variables, desplegar.
- IN-41 Usuarios iniciales: los crea la migración `6622c7e7a89b` (MD-11, ADR-17) al correr `alembic upgrade head`, en local y en el `preDeployCommand` de Railway. La migración `68b35bc27edb` cambia la contraseña inicial de `kiara`. Antes de abrir el sistema al público, cambiar las de los superadmin por unas fuertes. Para otro superadmin: en local, desde `api/`, `uv run python -m app.cli create-superadmin --username <u> --full-name "<nombre>"`; en Railway, desde la consola del servicio `api`, `python -m app.cli create-superadmin ...`. La contraseña se pide en pantalla, nunca como argumento. Existente.
- IN-42 Comprobar: el dominio de `front` carga la app y `https://<dominio>/api/health` responde `{"status": "ok"}`. Comprobado el 2026-12-14, junto con el login de `kiara`.
- IN-43 Si un push queda en "NEEDS_APPROVAL", aprobarlo en el panel de Railway (B-37).

## Comandos de verificación

- IN-50 API (desde `api/`): `uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`, `uv run alembic check` (sin migraciones faltantes; requiere base).
- IN-51 Front (desde `front/`): `corepack pnpm lint`, `corepack pnpm build`.
