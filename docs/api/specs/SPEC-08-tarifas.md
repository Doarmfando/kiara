# SPEC-08 Tarifa y monto sugerido

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-17, PEN-06, PEN-12, ADR-15, DA-05, DA-20.

## Objetivo

Ahorrar tiempo al registrar: el formulario propone el monto según la tarifa por hora, y la dueña lo deja o escribe lo que quiera.

## Reglas

- Tarifa única por cancha: `courts.hourly_rate`, hoy 40.00 soles por hora (MD-21). No cambia por franja.
- No se gestiona en el sistema: si cambia, los desarrolladores la actualizan con una migración de datos (MD-23).
- Sugerencia = `hourly_rate × duration_minutes / 60`, calculada en el formulario en céntimos enteros (1 h: 40.00; 1 h 30: 60.00; 2 h: 80.00; 30 min: 20.00).
- Siempre editable. El backend guarda el `price` enviado sin compararlo con la tarifa (BE-27).
- Cambiar la tarifa no modifica reservas ya registradas.

## Contrato

- `GET /api/courts` incluye `hourly_rate` como cadena (`"40.00"`). SPEC-03.
- Retirados: `GET /api/pricing/quote` y `GET /api/courts/{id}/rates` (ADR-15).

## Criterios de aceptación

- CA-01 `GET /api/courts` devuelve `hourly_rate: "40.00"` para la cancha inicial.
- CA-02 Crear una reserva de 60 minutos con `price: "35.00"` guarda 35.00.
- CA-03 En el formulario, 1 h propone 40.00, 1 h 30 propone 60.00 y 2 h 30 propone 100.00 (SPEC-14).
