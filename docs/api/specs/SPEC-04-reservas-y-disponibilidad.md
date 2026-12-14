# SPEC-04 Reservas y disponibilidad

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-04, RQ-06, RQ-07, RQ-08, RQ-09, RQ-11, PEN-10, PEN-19, ADR-08, ADR-09, ADR-14, ADR-18, BE-29, DA-02, DA-03, DA-07, DA-12, DA-19.
Cambiada el 2026-12-13: día completo en la disponibilidad (sin jornada) y listado del trabajador limitado a hoy.

## Objetivo

Cualquier usuario con sesión registra, consulta, reprograma y anula reservas sin que dos horarios se crucen, viendo qué horas están libres cada día.

## Reglas

- Entrada en hora de Lima: `date`, `start_time` y `duration_minutes` (ADR-14). El servidor arma `starts_at` y `ends_at` con America/Lima (GEN-09). Una reserva puede pasar de medianoche.
- BE-20 sin cruces; BE-21 pasos de 30 minutos y mínimo 30 minutos, sin horario de atención obligatorio; BE-22 anulada no se edita.
- Se permite registrar fechas pasadas (DA-12).
- `price` lo envía el usuario, mayor o igual a 0. El formulario lo propone con la tarifa (SPEC-08); el backend no lo impone.
- Crear acepta `customer_id` o `new_customer {full_name, phone}`; en el segundo caso crea el cliente en la misma transacción (SPEC-03).
- Crear acepta `initial_payment {amount, method}` opcional; se registra en la misma transacción (SPEC-05).
- Anular exige `reason` (3 a 200 caracteres). Permisos BE-26 (DA-07). Al anular, el horario queda libre.
- `is_finished` = `ends_at` ya pasó y la reserva está activa.
- Disponibilidad de una fecha D y cancha: los 48 bloques de `slot_minutes` del día completo, de 00:00 a 00:00 de D+1 (ADR-18). Cada bloque está libre u ocupado; uno ocupado incluye el id de la reserva, el nombre del cliente y el estado de pago. Los bloques que ya pasaron se marcan `is_past`. Para cada bloque libre se da `max_free_minutes`: cuántos minutos seguidos quedan libres desde ahí (hasta la siguiente reserva, mirando también el día siguiente). `reservations` lista las reservas activas que tocan el día D o las 24 horas siguientes, para que el formulario avise de un cruce aunque la reserva pase de medianoche.
- Listado: el trabajador siempre recibe las reservas de hoy, envíe lo que envíe (BE-29). Superadmin y administrador filtran por fechas; sin fechas, desde hoy; con `all_dates=true`, todas las fechas.

## Contrato

- `GET /api/availability?date=AAAA-MM-DD&court_id`: `{date, court_id, slot_minutes, default_duration_minutes, hourly_rate, slots: [{date, start_time, end_time, is_free, is_past, max_free_minutes, reservation?: {id, customer_name, payment_status}}], reservations: [{id, customer_name, payment_status, start_time, end_time, starts_at, ends_at}]}`. Error 400 `VALIDATION_ERROR`. S, A, T.
- `GET /api/reservations?date_from&date_to&all_dates&status&payment_status&q&court_id&page&page_size`: lista paginada (esquema en `api.md`, sin `payments`), orden por `starts_at` ascendente. Sin fechas: desde hoy; `all_dates=true`: todas (S, A). Para T siempre hoy (BE-29). Por defecto solo activas. Error 400 `INVALID_DATE_RANGE` si `date_from > date_to`. S, A, T.
- `POST /api/reservations`: `{court_id, customer_id | new_customer, date, start_time, duration_minutes, price, notes?, initial_payment?}`. 201 con la reserva. Errores 400 `VALIDATION_ERROR`, `INVALID_TIME_RANGE` (inicio o duración fuera de pasos de 30 o menor a 30); 404 cliente o cancha; 409 `SLOT_TAKEN` (con `details.conflicting_reservation_id`), `PHONE_TAKEN`, `PAYMENT_EXCEEDS_BALANCE`. S, A, T.
- `GET /api/reservations/{id}`: detalle con `payments`. 404. S, A, T.
- `PATCH /api/reservations/{id}`: `{customer_id?, date?, start_time?, duration_minutes?, price?, notes?}`. 200. Errores como crear más 409 `RESERVATION_NOT_EDITABLE`. S, A, T.
- `POST /api/reservations/{id}/cancel`: `{reason}`. 200 con la reserva. Errores 403, 404, 409 `RESERVATION_NOT_EDITABLE` (ya anulada), `RESERVATION_HAS_PAYMENTS`. S, A; T según DA-07.

## Casos límite

- Dos peticiones simultáneas por el mismo horario: una 201 y otra 409 `SLOT_TAKEN` (restricción de exclusión, B-24).
- Reserva de 18:00 a 19:00 y otra de 19:00 a 20:30: ambas válidas.
- Reserva de 23:00 con 120 minutos: termina 01:00 del día siguiente y ocupa ese tramo del día siguiente.
- Reprogramar una reserva sobre su propio horario (solapándose consigo misma): válido.
- Reserva anulada en un horario: ese horario se puede volver a reservar.
- Servidor en UTC y usuario en Lima: 19:00 de Lima se guarda como 00:00 UTC del día siguiente y se devuelve como 19:00.

## Criterios de aceptación

- CA-01 Crear una reserva que se cruza con otra activa devuelve 409 `SLOT_TAKEN`.
- CA-02 Dos creaciones concurrentes por el mismo horario dejan exactamente una reserva.
- CA-03 Una reserva que termina 19:00 y otra que empieza 19:00 conviven.
- CA-04 Anular libera el horario: la misma hora se puede reservar después.
- CA-05 `start_time` que no es múltiplo de 30 o `duration_minutes` de 45 o de 0 devuelven 400 `INVALID_TIME_RANGE`; 30, 90 y 150 minutos son válidos.
- CA-06 `GET /api/availability` marca ocupados exactamente los bloques de reservas activas y `max_free_minutes` llega hasta la siguiente reserva.
- CA-07 `date=2026-12-09`, `start_time=19:00` se guarda como `2026-12-10T00:00:00Z` y se devuelve como `2026-12-09T19:00:00-05:00`.
- CA-08 Editar o pagar una reserva anulada devuelve 409 `RESERVATION_NOT_EDITABLE`.
- CA-09 El trabajador recibe 409 `RESERVATION_HAS_PAYMENTS` al anular una reserva con pagos; el administrador puede.
- CA-10 Crear con `new_customer` e `initial_payment` crea cliente, reserva y pago en una transacción; si falla el pago, no queda nada.
- CA-11 Una reserva a las 10:00 se acepta y marca ocupados los bloques de 10:00 del día.
- CA-12 Una reserva de 23:00 por 120 minutos bloquea 00:00 a 01:00 del día siguiente.
- CA-13 La disponibilidad del 2026-12-10 tiene 48 bloques, de 00:00 a 00:00; una reserva del 10 a la 01:00 marca ocupado su bloque.
- CA-14 Con una reserva del 11 a la 01:00, todos los bloques del 10 están libres, el de 23:30 da `max_free_minutes` 90 y esa reserva aparece en `reservations` del 10.
- CA-15 El trabajador que pide otras fechas o `all_dates=true` recibe solo las de hoy; el detalle de una reserva de otro día responde 200.
- CA-16 El administrador con `all_dates=true` recibe reservas de cualquier fecha.

## Decisiones abiertas

- DA-07 anulación, DA-12 fechas pasadas.
