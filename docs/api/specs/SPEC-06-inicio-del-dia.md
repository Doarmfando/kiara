# SPEC-06 Inicio del día

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-10, PEN-13, DA-11.

## Objetivo

Dar en una sola llamada lo que se necesita al abrir el sistema: las reservas de hoy (hora de Lima) y los totales de la jornada actual, para todos los roles.

## Reglas

- "Hoy" es la jornada en curso en America/Lima, nunca la fecha del servidor (BE-28, ADR-16): de 15:00 a 02:00 del día siguiente; entre 00:00 y 01:59 sigue siendo la jornada del día anterior.
- Incluye las reservas activas de la jornada (más las del mismo día de calendario fuera de ella, como una en la mañana), ordenadas por hora, y los bloques libres restantes (mismo cálculo que disponibilidad).
- Totales de la jornada actual, para S, A y T (DA-11, cambiada el 2026-12-10): número de reservas, monto total, cobrado por Yape, cobrado en efectivo y saldo pendiente. Se calculan solo sobre las reservas de la jornada en curso y sus pagos.
- Ningún endpoint del trabajador devuelve acumulados de otros días ni de un rango: eso solo sale en el Excel (S y A).
- El endpoint no acepta fecha: siempre es la jornada actual.

## Contrato

- `GET /api/dashboard/today?court_id`: `{date, now, reservations: [...], free_slots: [{start_time, end_time}], totals: {count, price_total, paid_yape, paid_cash, balance_total}}`. S, A, T.

## Criterios de aceptación

- CA-01 A las 23:30 de Lima (04:30 UTC del día siguiente) devuelve la jornada de la fecha de Lima.
- CA-02 El trabajador y el administrador reciben los mismos totales, calculados solo con la jornada actual; reservas y pagos de ayer no suman.
- CA-03 Las reservas anuladas no aparecen ni suman.
- CA-04 A la 01:00 del 2026-12-11 (Lima) devuelve la jornada del 2026-12-10, con sus reservas de 15:00 a 02:00.
- CA-05 A las 03:00 del 2026-12-11 devuelve la jornada del 2026-12-11.
