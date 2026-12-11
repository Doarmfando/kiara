# SPEC-05 Pagos

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-05, PEN-11, ADR-09, DA-06.

## Objetivo

Registrar uno o más pagos por reserva (adelanto y saldo), cada uno con su método, y anular un pago mal registrado.

## Reglas

- Métodos: `yape` o `cash`. Uno por pago.
- `amount` mayor que 0 con dos decimales; no supera el saldo (BE-23).
- `paid_at` opcional; por defecto ahora en Lima. Puede ser pasado.
- Anular un pago exige `reason`; solo S y A (BE-26). El pago anulado no cuenta en `paid_amount`.
- Estado de pago calculado (MD-60 a MD-62).

## Contrato

- `POST /api/reservations/{id}/payments`: `{amount, method, paid_at?}`. 201 con la reserva actualizada (incluye `payments`). Errores 400, 404, 409 `RESERVATION_NOT_EDITABLE`, `PAYMENT_EXCEEDS_BALANCE`. S, A, T.
- `POST /api/payments/{id}/void`: `{reason}`. 200 con la reserva actualizada. Errores 403, 404, 409 si ya estaba anulado. S, A.

## Criterios de aceptación

- CA-01 Precio 80, pago de 30 por Yape: estado `partial`, saldo 50.
- CA-02 Luego 50 en efectivo: estado `paid`, saldo 0.
- CA-03 Un pago que excede el saldo devuelve 409 `PAYMENT_EXCEEDS_BALANCE`.
- CA-04 Anular el pago de 50 devuelve el estado a `partial`.
- CA-05 El trabajador recibe 403 al anular un pago.
- CA-06 Montos viajan como cadena `"30.00"` y se guardan sin error de redondeo.
