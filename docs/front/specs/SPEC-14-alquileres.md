# SPEC-14 Alquileres

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-03 a RQ-09, RQ-11, RQ-17, PEN-12, PEN-19, SPEC-03, SPEC-04, SPEC-05, SPEC-08, ADR-14, ADR-15, ADR-18, BE-29, DA-07, DA-11.
Cambiada el 2026-12-13: horas escritas a mano, sin "Otra hora", adelanto de 0 permitido y "Ver todo" en el listado.
Slices: `pages/reservations`, `pages/reservation-new`, `pages/reservation-detail`, `pages/reservation-edit`, `entities/reservation`, `entities/customer`, `features/report-download` (botón, SPEC-16).

## Objetivo

Cualquier usuario lista, crea, ve, reprograma y anula reservas y registra pagos, sin cruzar horarios.

## Ruta y acceso

`/reservations`, `/reservations/new`, `/reservations/:id`, `/reservations/:id/edit`. S, A, T. Anular según DA-07; anular pago solo S y A (el botón no aparece para T; el backend decide).

## Contrato con la API

- Listado: `GET /api/reservations` con `date_from`, `date_to`, `all_dates`, `status`, `payment_status`, `q`, `page`. Filtros en la URL (`from`, `to`, `all=1`, `status`, `payment`, `q`, `page`); por defecto desde hoy. S y A tienen "Ver todo" (todas las fechas). El trabajador no ve las fechas: el listado dice "Reservas de hoy." y envía la fecha de hoy; la API lo exige igual (BE-29).
- Crear: `GET /api/courts` (incluye `hourly_rate`), `GET /api/availability?date`, `GET /api/customers?q`, `POST /api/reservations`.
- Detalle: `GET /api/reservations/{id}`; `POST /api/reservations/{id}/payments`; `POST /api/payments/{id}/void`; `POST /api/reservations/{id}/cancel`.
- Editar: `PATCH /api/reservations/{id}` con la disponibilidad del día elegido.
- Errores por `code`: `SLOT_TAKEN` (mensaje y refrescar disponibilidad), `INVALID_TIME_RANGE`, `PAYMENT_EXCEEDS_BALANCE`, `RESERVATION_NOT_EDITABLE`, `RESERVATION_HAS_PAYMENTS`, `PHONE_TAKEN` (ofrecer usar el cliente existente).

## Formulario de reserva

Se abre como vista propia (`/reservations/new`); en escritorio puede verse como panel, pero con su URL (ADR-11).

1. Fecha (calendario; hoy por defecto o `?date`).
2. Hora de inicio: se escribe en formato de 12 horas ("7:30", "730" o "7:30 pm"; en el celular, con el teclado de números) y al lado se elige "am" o "pm" (vacío empieza en "pm"). Una hora de 13 a 23 escrita se entiende sola. Cualquier hora del día (ADR-18). Al salir del campo se ordena el texto ("730" pasa a "7:30"). La fecha es la del día en que empieza: una reserva a la 01:00 del sábado lleva la fecha del sábado. `?start` la llena.
3. Hora de fin: igual, en 12 horas con "am" o "pm". Al poner el inicio se propone inicio + 1 hora (`default_duration_minutes`); si ya había un horario, al mover el inicio se mantiene la duración. Si el fin es menor que el inicio, termina al día siguiente. Debajo se ve la duración ("1 h 30 min") y, si toca, "termina al día siguiente". Fin igual a inicio no se acepta. Horas en punto o y media; si no, al guardar se avisa (la API también lo revisa). El front envía `duration_minutes` (ADR-14).
   Debajo de las horas se listan las reservas que ya ocupan ese día ("Ya reservado este día"). Si el horario escrito se cruza con una, se avisa al momento ("Se cruza con la reserva de ...") y no se guarda; la revisión usa también las reservas de pasada la medianoche.
4. Cliente: buscar por nombre o teléfono; si no existe, "Nuevo cliente" con nombre y teléfono en el mismo formulario.
5. Monto (S/): aparece ya lleno con `hourly_rate × horas` de la cancha (40.00 por 1 hora, SPEC-08), calculado en céntimos enteros, y se recalcula al cambiar inicio o fin hasta que la usuaria lo edite a mano; desde ahí ya no se pisa. Siempre editable, con cualquier valor mayor o igual a 0. Si se editó, se muestra "Tarifa: S/ 60.00" con opción "Usar tarifa".
6. Adelanto opcional: monto y método (Yape o efectivo). Vacío o 0 no registra pago; negativos no se aceptan.
7. Notas opcionales.
Acción principal: "Guardar reserva".

## Detalle

Datos de la reserva, estado y estado de pago en texto, saldo, lista de pagos (fecha, método, monto, anulado), formulario "Registrar pago" (monto con el saldo sugerido, método), "Editar" y "Anular" (diálogo con motivo obligatorio).

"Compartir" (agregado el 2026-12-12; ajustado el 2026-12-13, PEN-19 parte 1): arma en el navegador una imagen para enviar al cliente, con opciones para compartir, descargar o copiar. Siempre lleva el nombre del cliente, la fecha, la hora y la duración. Nunca lleva el pago. No hay opciones para mostrar u ocultar datos. Código en `features/share-reservation`.

## Estados

Carga (`Skeleton`), vacío ("No hay reservas en estas fechas"), error con reintentar, guardando (botón deshabilitado), sin permiso (403), reserva anulada (solo lectura con el motivo).

## Escritorio y móvil

- Listado: tabla en escritorio (Fecha, Hora, Cliente, Teléfono, Monto, Falta cobrar, Pago, Estado, acción ver), con columnas del mismo ancho (`table-fixed`; "Acciones" más angosta), títulos y datos centrados y la misma letra en todas las celdas; en móvil, filas planas con hora y fecha, cliente y estado de pago. Filtros en una fila en escritorio, con el buscador de ancho fijo (20rem) para que no se estire; en móvil, rango de fechas visible y el resto en un botón "Filtros".
- Botón "Descargar reporte" en la cabecera del listado solo para S y A (SPEC-16).
- Formulario: una columna en móvil; fecha, hora de inicio y hora de fin en una fila cuando hay espacio.
- Detalle: pagos en columna derecha en escritorio, debajo en móvil.

## Textos

`shared/i18n/es/reservation.ts`, `shared/i18n/es/customer.ts`, `shared/i18n/es/payment.ts`, `shared/i18n/es/errors.ts`.

## Detalles fijados al implementar (2026-12-10)

- Fecha con el campo nativo del navegador (`type="date"`). Horas con `shared/ui/time-input.tsx`: texto más botones "am" y "pm", que entrega "HH:MM" de 24 horas al formulario y a la API. El campo `type="time"` del navegador no sirve porque muestra 24 o 12 horas según el idioma del equipo. Sin dependencias nuevas. Antes las horas eran listas; se cambió el 2026-12-13.
- Todas las horas que se muestran (listado, detalle, Inicio, formulario, pagos e imagen para compartir) van en 12 horas: "7:00 – 8:30 pm", "11:00 pm – 1:00 am". El Excel no cambia.
- Al editar, la propia reserva no cuenta como cruce. Si se registra un cliente nuevo al editar, primero se crea el cliente y luego se cambia la reserva.

## Criterios de aceptación

- CA-01 Al escribir un horario que se cruza con otra reserva, se avisa con el nombre y la hora de esa reserva y no se guarda.
- CA-02 Si otro usuario ocupa la hora mientras se llena el formulario, al guardar se muestra "Ese horario acaba de ocuparse" y se refrescan las horas sin perder lo escrito.
- CA-03 Registrar un adelanto deja la reserva en "Adelanto" con su saldo; completar el saldo la deja en "Pagado".
- CA-04 Anular pide motivo y, al confirmar, la reserva queda "Anulada" y su horario vuelve a estar libre.
- CA-05 Los filtros de fecha quedan en la URL y sobreviven a recargar.
- CA-06 El trabajador no ve "Descargar reporte" ni "Anular pago".
- CA-07 A 360 px no hay desplazamiento horizontal y los controles miden al menos 44 px.
- CA-08 Crear una reserva completa se puede hacer solo con teclado.
- CA-09 Al escribir 6:00 pm la hora de fin se propone 7:00 pm; cambiarla a 8:30 pm muestra "2 h 30 min" y envía `duration_minutes: 150`. Con inicio 11:00 pm y fin 1:00 am dice "termina al día siguiente" y envía 120.
- CA-10 Al elegir una hora el monto aparece en 40.00; al pasar a 1 h 30 cambia a 60.00; después de editarlo a mano (por ejemplo 35.00), cambiar el horario ya no lo modifica y se guarda 35.00.
- CA-11 Un fin que choca con una reserva de pasada la medianoche también se avisa.
- CA-13 Con fecha 11 e inicio 01:00 se crea la reserva del 11 a la 01:00.
- CA-14 Se puede registrar una reserva a las 10:00 o a las 03:30.
- CA-15 Un adelanto de 0 guarda la reserva sin pagos (estado "Pendiente").
- CA-16 S y A ven "Ver todo" y listan todas las fechas; el trabajador no ve fechas y solo lista las de hoy.
- CA-12 El trabajador usa el listado, el detalle y el formulario completos (crear, editar, registrar pagos); no ve reporte ni usuarios, y el listado no muestra sumas de un rango de fechas a ningún rol (DA-01, DA-11).
