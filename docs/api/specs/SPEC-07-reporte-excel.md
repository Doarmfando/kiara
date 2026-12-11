# SPEC-07 Reporte Excel

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-13, RQ-14, PEN-15, ADR-10, DA-08.

## Objetivo

El administrador descarga un Excel plano de las reservas de un rango de fechas, o de todas, eligiendo las columnas, para enviarlo al contador.

## Reglas

- Solo S y A (BE-24).
- `date_from` y `date_to` opcionales. Sin ninguno: todas. Con uno solo: abierto por ese lado. `date_from > date_to`: 400 `INVALID_DATE_RANGE`.
- Filtra por la fecha de inicio de la reserva en hora de Lima.
- `include_cancelled`: por defecto `false`; las anuladas no se muestran (DA-08).
- `columns`: lista de claves separadas por coma, en el orden en que se quieren. Sin `columns`: todas las de `default`. Clave desconocida o lista vacía: 400 `INVALID_COLUMNS`.
- Columnas disponibles (clave, encabezado):
  - `date` Fecha (default)
  - `start_time` Hora inicio (default)
  - `end_time` Hora fin (default)
  - `duration` Duración (default), texto `1 h 30 min`
  - `customer` Cliente (default)
  - `phone` Teléfono (default)
  - `price` Monto (default)
  - `paid` Pagado (default)
  - `balance` Saldo (default)
  - `method` Método de pago (default): `Yape`, `Efectivo`, `Yape y efectivo` o vacío
  - `payment_status` Estado de pago (default): `Pendiente`, `Adelanto` o `Pagado`
  - `paid_yape` Pagado Yape
  - `paid_cash` Pagado efectivo
  - `notes` Notas
  - `status` Estado: `Reservada` o `Anulada`
  - `cancel_reason` Motivo de anulación
  - `created_by` Registrado por
- Una hoja llamada `Reservas`. Fila 1: encabezados. Una fila por reserva, ordenadas por fecha y hora.
- Tipos de celda: fecha como fecha de Excel con formato `dd/mm/yyyy`; horas como texto `HH:MM`; montos como número con formato `0.00`; teléfono como texto.
- Sin colores, negritas, bordes, fórmulas, filtros, filas de total ni celdas combinadas (RQ-14). Ancho de columna ajustado al contenido.
- Nombre del archivo: `reservas_<desde>_<hasta>.xlsx`, o `reservas_todo.xlsx`.
- Datetimes sin zona al escribir (B-28).

## Contrato

- `GET /api/reports/columns`: `[{key, label, default}]` en el orden de arriba. S, A.
- `GET /api/reports/reservations.xlsx?date_from&date_to&include_cancelled&columns`: 200 con `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` y `Content-Disposition: attachment; filename=...`. Errores 400 `INVALID_DATE_RANGE`, `INVALID_COLUMNS`, 403 `FORBIDDEN`. S, A.

## Casos límite

- Rango sin reservas: archivo con solo la fila de encabezados.
- `include_cancelled=true` sin la columna `status`: se exporta igual; el usuario eligió no verla.

## Criterios de aceptación

- CA-01 El trabajador recibe 403 en ambos endpoints.
- CA-02 Sin `columns`, el archivo tiene una hoja `Reservas` y los encabezados de las columnas `default` en su orden.
- CA-03 Con `columns=customer,price`, el archivo tiene exactamente esas dos columnas en ese orden.
- CA-04 Ninguna celda tiene relleno, borde ni negrita.
- CA-05 Una reserva de 19:00 a 20:00 de Lima aparece con esas horas y su fecha de Lima.
- CA-06 Por defecto una reserva anulada no aparece; con `include_cancelled=true`, sí.
- CA-07 Sin fechas se exportan todas.
- CA-08 `columns=foo` devuelve 400 `INVALID_COLUMNS`.
