# Roadmap

Pendientes en orden de prioridad. Uno nuevo se agrega aquí con su ID antes de trabajarlo. Al terminar uno se actualiza su estado y la bitácora.

### PEN-01 Crear el proyecto del frontend

Prioridad: alta. Estado: terminado.
Vite + React + TypeScript estricto con pnpm en `front/`. Se comprueba con `corepack pnpm build`.

### PEN-02 Alias `@/`, lint y búsquedas de FSD

Prioridad: alta. Estado: terminado.
Alias en `vite.config.ts`, `tsconfig.json` y `tsconfig.app.json`; oxlint con excepción para `src/shared/ui/`. Búsquedas en `docs/front/arquitectura/README.md`.

### PEN-03 shadcn/ui con alias hacia `shared/` y tokens

Prioridad: alta. Estado: terminado.
`front/components.json` apunta a `@/shared/ui` (B-01); `src/app/styles/tokens.css` con paleta, papeles y puente. Componente `button` instalado.

### PEN-04 Crear el proyecto de la API

Prioridad: alta. Estado: terminado.
uv + FastAPI en `api/`, configuración por entorno, sesión de SQLAlchemy, Alembic inicializado, `GET /api/health` con prueba. Se comprueba con `uv run pytest`.

### PEN-05 Primer despliegue en Railway

Prioridad: alta. Estado: terminado el 2026-12-14. Front, API y PostgreSQL en línea; las cuatro migraciones corrieron en Railway; `/api/health` y el login de `kiara` comprobados por el dominio del front. Sin revisión en navegador.
Crear el proyecto, PostgreSQL y los servicios `api` y `front` según `docs/despliegue/README.md`. Se comprueba abriendo el dominio de `front` y `/api/health` a través de él.

### PEN-06 Modelos y primera migración

Prioridad: alta. Estado: terminado el 2026-12-10.
Instancia local `kiara` creada (IN-05), migración aplicada, 13 pruebas de esquema en `api/tests/test_schema.py`.
Tablas de `docs/api/_base_de_datos.md` con `btree_gist` y la restricción de exclusión, y la cancha inicial (tarifa 40.00, jornada 15:00 a 02:00). SPEC-02 a SPEC-05 y SPEC-08. Se comprueba con `alembic upgrade head` en una base local y revisando el SQL.

### PEN-07 Autenticación y comando para crear el superadmin

Prioridad: alta. Estado: terminado el 2026-12-10 (14 pruebas en `api/tests/test_auth.py`). Falta que los desarrolladores creen su superadmin en la base local y luego en Railway (IN-41).
SPEC-01. Login, logout, `me`, cookie, dependencias de rol y `python -m app.cli create-superadmin`.

### PEN-08 Marco del frontend: cliente HTTP, sesión, guardas y pantallas del sistema

Prioridad: alta. Estado: terminado el 2026-12-10, incluida la guarda por rol y "Sin acceso". Verificado por compilación; falta revisión en navegador.
SPEC-11. Instala React Router y TanStack Query (ADR-11). Barra lateral en escritorio y `Sheet` en móvil.

### PEN-09 Pantalla de inicio de sesión

Prioridad: alta. Estado: terminado el 2026-12-10. Verificado por compilación; falta revisión en navegador con un superadmin creado (IN-41).
SPEC-12. Instala react-hook-form, zod y sonner (ADR-11).

### PEN-10 Clientes, reservas y disponibilidad en la API

Prioridad: alta. Estado: terminado el 2026-12-10 (`test_customers`, `test_reservations`, `test_availability`).
SPEC-03, SPEC-04 y SPEC-08. Incluye 409 `SLOT_TAKEN`, la prueba de reservas simultáneas, reservas que pasan de medianoche y la disponibilidad por jornada.

### PEN-11 Pagos en la API

Prioridad: alta. Estado: terminado el 2026-12-10 (`test_reservations`).
SPEC-05.

### PEN-12 Pantallas de Alquileres

Prioridad: alta. Estado: terminado el 2026-12-10. Verificado por compilación y lint; falta revisión en navegador.
SPEC-14: listado con filtro de fechas, crear, detalle con pagos, editar y anular.

### PEN-13 Inicio (reservas del día)

Prioridad: alta. Estado: terminado el 2026-12-10 (API con `test_dashboard`; front verificado por compilación, falta navegador).
SPEC-06 en la API y SPEC-13 en el front.

### PEN-14 Gestión de usuarios

Prioridad: media. Estado: terminado el 2026-12-10 (API con `test_users`; front verificado por compilación, falta navegador).
SPEC-02 en la API y SPEC-15 en el front.

### PEN-15 Reporte Excel

Prioridad: media. Estado: terminado el 2026-12-10 (API con `test_reports`; front verificado por compilación, falta navegador).
SPEC-07 en la API y SPEC-16 en el front.

### PEN-18 Cargar tarifas y pantalla para editarlas

Retirado el 2026-12-10: la tarifa es fija (40 soles por hora) y va en la migración inicial; no se gestiona en el sistema (DA-05, DA-20, ADR-15).

### PEN-19 Correcciones de diseño de la revisión del 2026-12-13

Prioridad: alta. Estado: hecho el 2026-12-13 (las 8 partes), verificado con pruebas de la API, lint y build; falta revisarlo en navegador.
Plan, pedido y capturas en `docs/front/correcciones_mi_causita/README.md`. Casi todo es del front. La parte 6 (listado del trabajador limitado al día, BE-29) y la parte 8 (horarios a cualquier hora, ADR-18 en lugar de ADR-16) cambiaron también la API. Tarea §11.

### PEN-20 Pantalla de clientes

Prioridad: alta. Estado: en curso desde el 2026-12-22. API con 107 pruebas; front verificado por lint y build. Levantado en local el 2026-12-22; falta la revisión del usuario en el navegador.
Pedido: "broder falta el crud de clientes empieza". API: ver y borrar un cliente (SPEC-03, BE-30). Front: listado, nuevo, editar y borrar (SPEC-17). Tarea §13.

### PEN-16 Pruebas del frontend

Prioridad: baja. Estado: pendiente.
Depende de DA-16.

### PEN-17 Recolorear con la marca

Prioridad: baja. Estado: pendiente.
Depende de DA-09. Receta P-05.
