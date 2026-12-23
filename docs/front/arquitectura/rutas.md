# Rutas

Implementado el 2026-12-10 (PEN-08, PEN-12 a PEN-15), con la guarda `RequireRole` y "Sin acceso" en `app/router/guards.tsx`. Router en `app/router/` con cada página cargada a demanda (`lazy`). Constantes en `shared/config/routes.ts`.

## Mapa

Roles: S superadmin, A administrador, T trabajador.

- `/login`: pública. `pages/login`. Con sesión, redirige a `/`. SPEC-12.
- `/`: S, A, T. `pages/home`. Inicio del día. SPEC-13.
- `/reservations`: S, A, T. `pages/reservations`. Listado con filtros en la URL (`from`, `to`, `status`, `payment`, `q`, `page`). SPEC-14.
- `/reservations/new`: S, A, T. `pages/reservation-new`. Acepta `?date=&start=` para venir desde un bloque libre. SPEC-14.
- `/reservations/:id`: S, A, T. `pages/reservation-detail`. Pagos y anular. SPEC-14.
- `/reservations/:id/edit`: S, A, T. `pages/reservation-edit`. SPEC-14.
- `/customers`: S, A, T. `pages/customers`. Listado con `q` y `page` en la URL. SPEC-17.
- `/customers/new`: S, A, T. `pages/customer-new`. SPEC-17.
- `/customers/:id/edit`: S, A, T. `pages/customer-edit`. Borrar solo para S y A. SPEC-17.
- `/users`: S, A. `pages/users`. SPEC-15.
- `/users/new`: S, A. `pages/user-new`. SPEC-15.
- `/users/:id/edit`: S, A. `pages/user-edit`. SPEC-15.
- `*`: `pages/not-found`.

El reporte Excel no tiene ruta: es un diálogo desde `/reservations` (SPEC-16).

## Guardas

- Sesión: `GET /api/auth/me` al arrancar. Sin sesión, a `/login?next=<ruta actual>`.
- Rol: `/users*` solo para S y A; el trabajador ve la pantalla "Sin acceso". El menú tampoco la muestra (DA-01).
- Ocultar un menú no protege nada: el backend decide siempre.

## Estados del sistema

- 401 en cualquier petición: se limpia la caché y se va a `/login?next=...`.
- 403: pantalla "Sin acceso".
- 404: pantalla "No encontrado".
- Error inesperado: pantalla de error con botón para reintentar.

## Estado en la URL

Filtros, página y rango de fechas van en la URL para poder recargar y compartir. Crear y editar tienen URL propia, separada del listado; el detalle también.
