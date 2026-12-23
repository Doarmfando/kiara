# Contrato de la API

Ruta base `/api`. Mismo origen que el front (ADR-07). Todos los endpoints del mapa existen desde el 2026-12-10, con pruebas en `api/tests/`. Formato de errores en `api/app/core/errors.py`.

## Autenticación

- Cookie `session` con un JWT firmado (HS256) que lleva `sub` (id del usuario) y `exp`. `HttpOnly`, `Secure` (salvo local, B-29), `SameSite=Lax`, `Path=/api`. Duración `JWT_EXPIRE_HOURS` (12 por defecto).
- En cada petición se carga el usuario y se rechaza si está inactivo: desactivar a alguien corta su sesión de inmediato.
- CSRF: mismo origen y `SameSite=Lax`; además toda escritura con cuerpo exige `Content-Type: application/json` (un formulario de otro sitio no puede enviarlo sin CORS). FastAPI ya rechaza cuerpos que no son JSON con 400 (existente, probado en `test_auth.py`).
- Errores 401, 403, 404 y 405 del framework y cualquier error inesperado (500 `INTERNAL_ERROR`) salen con la misma forma `{code, message, details}`.

## Convenciones

- JSON en `snake_case`. Fechas `AAAA-MM-DD`, horas `HH:MM`, fecha y hora ISO 8601 con desplazamiento de Lima (`2026-12-09T19:00:00-05:00`).
- Montos como cadena con dos decimales (`"80.00"`).
- Listas: `page` (desde 1) y `page_size` (por defecto 20, máximo 100). Respuesta `{items, page, page_size, total, total_pages}`.
- Errores: `{code, message, details}`. `code` estable en mayúsculas; `message` en español.

## Códigos HTTP y errores comunes

- 400 `VALIDATION_ERROR` (con `details` por campo), `INVALID_TIME_RANGE`, `INVALID_DATE_RANGE`, `INVALID_COLUMNS`. Retirado: `OUTSIDE_BUSINESS_HOURS` (ADR-14).
- 401 `NOT_AUTHENTICATED`, `INVALID_CREDENTIALS`.
- 403 `FORBIDDEN`.
- 404 `NOT_FOUND`.
- 409 `SLOT_TAKEN`, `RESERVATION_NOT_EDITABLE`, `PAYMENT_EXCEEDS_BALANCE`, `RESERVATION_HAS_PAYMENTS`, `PAYMENT_ALREADY_VOIDED`, `USERNAME_TAKEN`, `PHONE_TAKEN`, `CUSTOMER_HAS_RESERVATIONS`, `CANNOT_CHANGE_SELF`.

## Mapa de endpoints

Roles: S superadmin, A administrador, T trabajador.

- `GET /api/health`: público. Existente.
- `POST /api/auth/login`: público. SPEC-01. Existente.
- `POST /api/auth/logout`: cualquiera (con o sin sesión). SPEC-01. Existente.
- `GET /api/auth/me`: S, A, T. SPEC-01. Existente.
- `GET /api/users`: S, A. SPEC-02. Existente.
- `POST /api/users`: S, A. SPEC-02. Existente.
- `GET /api/users/{id}`: S, A. SPEC-02. Existente (agregado el 2026-12-10 para editar).
- `PATCH /api/users/{id}`: S, A. SPEC-02. Existente.
- `POST /api/users/{id}/password`: S, A. SPEC-02. Existente.
- `GET /api/courts`: S, A, T. SPEC-03. Existente.
- `GET /api/customers`: S, A, T. SPEC-03. Existente.
- `POST /api/customers`: S, A, T. SPEC-03. Existente.
- `GET /api/customers/{id}`: S, A, T. SPEC-03. Agregado el 2026-12-22 para editar (PEN-20).
- `PATCH /api/customers/{id}`: S, A, T. SPEC-03. Existente.
- `DELETE /api/customers/{id}`: S, A; solo sin reservas (BE-30). SPEC-03. Agregado el 2026-12-22 (PEN-20).
- `GET /api/availability`: S, A, T. SPEC-04. Existente.
- Retirados antes de implementarse (ADR-15): `GET /api/pricing/quote` y `GET /api/courts/{id}/rates`. La tarifa viaja en `GET /api/courts` (SPEC-08).
- `GET /api/reservations`: S, A, T (T siempre ve solo hoy; BE-29). SPEC-04. Existente.
- `POST /api/reservations`: S, A, T. SPEC-04. Existente.
- `GET /api/reservations/{id}`: S, A, T. SPEC-04. Existente.
- `PATCH /api/reservations/{id}`: S, A, T. SPEC-04. Existente.
- `POST /api/reservations/{id}/cancel`: S, A; T según DA-07. SPEC-04. Existente.
- `POST /api/reservations/{id}/payments`: S, A, T. SPEC-05. Existente.
- `POST /api/payments/{id}/void`: S, A. SPEC-05. Existente.
- `GET /api/dashboard/today`: S, A, T (totales solo de hoy, para todos; DA-11). SPEC-06. Existente.
- `GET /api/reports/columns`: S, A. SPEC-07. Existente.
- `GET /api/reports/reservations.xlsx`: S, A. SPEC-07. Existente.

## Esquema de reserva (salida)

`{id, court: {id, name}, customer: {id, full_name, phone}, date, start_time, end_time, duration_minutes, starts_at, ends_at, price, paid_amount, balance, payment_status, status, is_finished, notes, cancel_reason, payments: [...], created_by: {id, full_name}, created_at}`. `payments` solo en el detalle; cada pago: `{id, amount, method, paid_at, created_by: {id, full_name}, is_voided, voided_at, void_reason}`. Las escrituras de reservas y pagos responden con el detalle. `date` y `start_time` son de inicio; `end_time` puede ser del día siguiente si pasa de medianoche (`ends_at` lo dice sin ambigüedad).

## Detalles fijados al implementar (2026-12-10)

- `court_id` es opcional en `GET /api/availability`, `POST /api/reservations` y `GET /api/dashboard/today`: sin él se usa la primera cancha activa (hoy hay una sola).
- `GET /api/availability`: cada elemento de `reservations` trae también `customer_name` y `payment_status`. `max_free_minutes` llega como máximo a 1440 si no hay otra reserva después; en un bloque ocupado es 0.
- `GET /api/dashboard/today`: `free_slots` son los tramos libres seguidos del día que aún no terminaron, cada uno `{date, start_time, end_time}`; `end_time` "00:00" es la medianoche al final del día. Cambiado el 2026-12-13 (ADR-18): sin `journey_start` ni `journey_end`.
- `GET /api/reservations` sin fechas lista desde hoy por fecha de calendario de Lima; con `all_dates=true` (solo S y A) lista todas las fechas. Para T la API usa siempre hoy, sin importar lo que envíe (BE-29). `status` acepta `active` (por defecto), `cancelled` o `all`.
- `GET /api/availability` y `GET /api/courts` ya no traen `day_view_start` ni `day_view_end` (ADR-18). La disponibilidad trae los 48 bloques del día y en `reservations` también las de las 24 horas siguientes.
- `POST /api/payments/{id}/void` sobre un pago ya anulado: 409 `PAYMENT_ALREADY_VOIDED`.
- Reporte con una sola fecha: `reservas_<desde>_fin.xlsx` o `reservas_inicio_<hasta>.xlsx`.
