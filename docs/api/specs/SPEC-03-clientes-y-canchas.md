# SPEC-03 Clientes y canchas

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-03, RQ-15, PEN-10, DA-04, DA-13.

## Objetivo

Cualquier usuario con sesión registra y busca clientes para usarlos en reservas. Las canchas se listan para elegir.

## Reglas

- Cliente: `full_name` (2 a 80 caracteres) y `phone` obligatorio de 9 dígitos, único (DA-13). Se guardan sin espacios al borde; el teléfono solo con dígitos.
- Búsqueda `q` por nombre (sin distinguir mayúsculas ni tildes si es simple de hacer; si no, solo mayúsculas) o por teléfono.
- No se borran clientes en esta versión.
- Canchas: solo lectura en la API. Se crean por migración (MD-21).

## Contrato

- `GET /api/customers?q&page&page_size`: lista `{id, full_name, phone, notes}` ordenada por nombre. S, A, T.
- `POST /api/customers`: `{full_name, phone, notes?}`. 201. Errores 400, 409 `PHONE_TAKEN` (con `details.customer_id`). S, A, T.
- `PATCH /api/customers/{id}`: `{full_name?, phone?, notes?}`. 200. Errores 400, 404, 409 `PHONE_TAKEN`. S, A, T.
- `GET /api/courts`: `[{id, name, hourly_rate, slot_minutes, min_duration_minutes, default_duration_minutes}]` activas. S, A, T. Sin horario de la cancha desde el 2026-12-13 (ADR-18).

## Criterios de aceptación

- CA-01 Crear un cliente con un teléfono ya registrado devuelve 409 `PHONE_TAKEN` con el id existente.
- CA-02 `q=juan` encuentra "Juan Perez" y "JUAN PEREZ".
- CA-03 `q=999000001` encuentra al cliente por teléfono.
- CA-04 Sin sesión, 401 en todos.
