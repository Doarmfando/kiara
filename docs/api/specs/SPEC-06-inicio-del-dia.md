# SPEC-06 Inicio del día

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-10, PEN-13, PEN-19, DA-11, ADR-18.
Cambiada el 2026-12-13: día de calendario completo, sin jornada, y horarios libres como tramos.

## Objetivo

Dar en una sola llamada lo que se necesita al abrir el sistema: las reservas de hoy (hora de Lima) y los totales del día, para todos los roles.

## Reglas

- "Hoy" es el día de calendario en America/Lima, nunca la fecha del servidor (BE-28, ADR-18): de 00:00 a 00:00 del día siguiente. A la 01:00 ya es el día nuevo.
- Incluye las reservas activas que empiezan hoy, ordenadas por hora (una de la noche anterior que termina hoy no se cuenta), y los horarios libres que quedan: bloques libres que aún no terminaron, unidos en tramos seguidos.
- Totales del día, para S, A y T (DA-11, cambiada el 2026-12-10): número de reservas, monto total, cobrado por Yape, cobrado en efectivo y saldo pendiente. Se calculan solo sobre las reservas que empiezan hoy y sus pagos.
- Ningún endpoint del trabajador devuelve acumulados de otros días ni de un rango: eso solo sale en el Excel (S y A).
- El endpoint no acepta fecha: siempre es hoy.

## Contrato

- `GET /api/dashboard/today?court_id`: `{date, now, reservations: [...], free_slots: [{date, start_time, end_time}], totals: {count, price_total, paid_yape, paid_cash, balance_total}}`. S, A, T.

## Criterios de aceptación

- CA-01 A las 23:30 de Lima (04:30 UTC del día siguiente) devuelve el día de la fecha de Lima.
- CA-02 El trabajador y el administrador reciben los mismos totales, calculados solo con hoy; reservas y pagos de ayer no suman.
- CA-03 Las reservas anuladas no aparecen ni suman.
- CA-04 A las 00:30 del 2026-12-11 (Lima) devuelve el día 2026-12-11 con sus reservas de la 01:00 y de las 09:00; la de las 20:00 del 10 ya no aparece.
- CA-05 Una reserva del día anterior de 23:00 a 01:00 no aparece ni suma hoy, pero ocupa la madrugada: el primer horario libre empieza a la 01:00.
- CA-06 Con una reserva de 19:00 a 20:00, a las 16:10 los horarios libres son 16:00 a 19:00 y 20:00 a 00:00 (`end_time` "00:00" es la medianoche).
