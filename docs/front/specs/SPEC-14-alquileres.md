# SPEC-14 Alquileres

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-03 a RQ-09, RQ-11, RQ-17, PEN-12, SPEC-03, SPEC-04, SPEC-05, SPEC-08, ADR-14, ADR-15, ADR-16, DA-07, DA-11.
Slices: `pages/reservations`, `pages/reservation-new`, `pages/reservation-detail`, `pages/reservation-edit`, `entities/reservation`, `entities/customer`, `features/report-download` (botón, SPEC-16).

## Objetivo

Cualquier usuario lista, crea, ve, reprograma y anula reservas y registra pagos, viendo solo horarios libres.

## Ruta y acceso

`/reservations`, `/reservations/new`, `/reservations/:id`, `/reservations/:id/edit`. S, A, T. Anular según DA-07; anular pago solo S y A (el botón no aparece para T; el backend decide).

## Contrato con la API

- Listado: `GET /api/reservations` con `date_from`, `date_to`, `status`, `payment_status`, `q`, `page`. Filtros en la URL; por defecto desde hoy.
- Crear: `GET /api/courts` (incluye `hourly_rate`), `GET /api/availability?date`, `GET /api/customers?q`, `POST /api/reservations`.
- Detalle: `GET /api/reservations/{id}`; `POST /api/reservations/{id}/payments`; `POST /api/payments/{id}/void`; `POST /api/reservations/{id}/cancel`.
- Editar: `PATCH /api/reservations/{id}` con la disponibilidad del día elegido.
- Errores por `code`: `SLOT_TAKEN` (mensaje y refrescar disponibilidad), `INVALID_TIME_RANGE`, `PAYMENT_EXCEEDS_BALANCE`, `RESERVATION_NOT_EDITABLE`, `RESERVATION_HAS_PAYMENTS`, `PHONE_TAKEN` (ofrecer usar el cliente existente).

## Formulario de reserva

Se abre como vista propia (`/reservations/new`); en escritorio puede verse como panel, pero con su URL (ADR-11).

1. Fecha (calendario; hoy por defecto o `?date`).
2. Hora de inicio: bloques libres de la jornada de esa fecha, de 15:00 a 02:00, en pasos de 30 minutos (de `availability`); los ocupados no se muestran. Los de pasada la medianoche dicen "(madrugada)" y se envían con su fecha de calendario (la del bloque). "Otra hora" permite elegir cualquier hora del día, por ejemplo en la mañana (ADR-16). Si viene `?start` y ya no está libre, se avisa.
3. Hora de fin: al elegir inicio se propone inicio + 1 hora (`default_duration_minutes`). Se cambia libremente en pasos de 30 minutos (30 min, 2 h 30 o más), sin pasar de `max_free_minutes`; si cruza medianoche se indica "(día siguiente)". Junto a la hora de fin se ve la duración en texto ("1 h 30 min"). El front envía `duration_minutes` (ADR-14).
4. Cliente: buscar por nombre o teléfono; si no existe, "Nuevo cliente" con nombre y teléfono en el mismo formulario.
5. Monto (S/): aparece ya lleno con `hourly_rate × horas` de la cancha (40.00 por 1 hora, SPEC-08), calculado en céntimos enteros, y se recalcula al cambiar inicio o fin hasta que la usuaria lo edite a mano; desde ahí ya no se pisa. Siempre editable, con cualquier valor mayor o igual a 0. Si se editó, se muestra "Tarifa: S/ 60.00" con opción "Usar tarifa".
6. Adelanto opcional: monto y método (Yape o efectivo).
7. Notas opcionales.
Acción principal: "Guardar reserva".

## Detalle

Datos de la reserva, estado y estado de pago en texto, saldo, lista de pagos (fecha, método, monto, anulado), formulario "Registrar pago" (monto con el saldo sugerido, método), "Editar" y "Anular" (diálogo con motivo obligatorio).

## Estados

Carga (`Skeleton`), vacío ("No hay reservas en estas fechas"), error con reintentar, guardando (botón deshabilitado), sin permiso (403), reserva anulada (solo lectura con el motivo).

## Escritorio y móvil

- Listado: tabla en escritorio (Fecha, Hora, Cliente, Teléfono, Monto, Estado de pago, Estado, acción ver); en móvil, filas planas con hora y fecha, cliente y estado de pago. Filtros en una fila en escritorio; en móvil, rango de fechas visible y el resto en un botón "Filtros".
- Botón "Descargar reporte" en la cabecera del listado solo para S y A (SPEC-16).
- Formulario: una columna en móvil; hora inicio y fin en dos columnas desde `md:`.
- Detalle: pagos en columna derecha en escritorio, debajo en móvil.

## Textos

`shared/i18n/es/reservation.ts`, `shared/i18n/es/customer.ts`, `shared/i18n/es/payment.ts`, `shared/i18n/es/errors.ts`.

## Detalles fijados al implementar (2026-12-10)

- Fecha con el campo de fecha nativo del navegador y horas con `NativeSelect` de shadcn: no se agregó una librería de calendario (sin dependencias nuevas).
- "Otra hora" ofrece cualquier hora libre del día de calendario elegido, en pasos de 30 minutos. Desde Inicio, un bloque de madrugada llega con su fecha de calendario y se elige como "Otra hora".
- La lista de horas de fin llega hasta la siguiente reserva, con un tope práctico de 12 horas.
- Al editar, los bloques de la propia reserva cuentan como libres. Si se registra un cliente nuevo al editar, primero se crea el cliente y luego se cambia la reserva.

## Criterios de aceptación

- CA-01 Al elegir una fecha, la lista de horas de inicio no incluye ningún bloque ocupado.
- CA-02 Si otro usuario ocupa la hora mientras se llena el formulario, al guardar se muestra "Ese horario acaba de ocuparse" y se refrescan las horas sin perder lo escrito.
- CA-03 Registrar un adelanto deja la reserva en "Adelanto" con su saldo; completar el saldo la deja en "Pagado".
- CA-04 Anular pide motivo y, al confirmar, la reserva queda "Anulada" y su horario vuelve a estar libre.
- CA-05 Los filtros de fecha quedan en la URL y sobreviven a recargar.
- CA-06 El trabajador no ve "Descargar reporte" ni "Anular pago".
- CA-07 A 360 px no hay desplazamiento horizontal y los controles miden al menos 44 px.
- CA-08 Crear una reserva completa se puede hacer solo con teclado.
- CA-09 Al elegir 18:00 la hora de fin se propone 19:00; cambiarla a 20:30 muestra "2 h 30 min" y envía `duration_minutes: 150`.
- CA-10 Al elegir una hora el monto aparece en 40.00; al pasar a 1 h 30 cambia a 60.00; después de editarlo a mano (por ejemplo 35.00), cambiar el horario ya no lo modifica y se guarda 35.00.
- CA-13 Elegir el bloque 01:00 de la jornada del 10 crea la reserva con fecha 11 a la 01:00.
- CA-14 Con "Otra hora" se puede registrar una reserva a las 10:00.
- CA-11 Las horas de fin ofrecidas nunca chocan con la siguiente reserva.
- CA-12 El trabajador usa el listado, el detalle y el formulario completos (crear, editar, registrar pagos); no ve reporte ni usuarios, y el listado no muestra sumas de un rango de fechas a ningún rol (DA-01, DA-11).
