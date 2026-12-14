# SPEC-13 Inicio del día

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-10, RQ-08, PEN-13, PEN-19, SPEC-06, DA-11, ADR-18.
Cambiada el 2026-12-13: día completo, horarios libres como tramos y totales sin íconos.
Slices: `pages/home`, `entities/reservation`.

## Objetivo

Al entrar, cualquier usuario ve de inmediato las reservas de hoy (hora de Lima) y los horarios libres, sin elegir filtros, y los totales del día (todos los roles; nada acumulado de otros días).

## Ruta y acceso

`/`. S, A, T.

## Contrato con la API

- `GET /api/dashboard/today` (clave `['dashboard', 'today']`), refresco cada 60 s y al volver a la pestaña.
- Campos: `date`, `reservations[]` (`start_time`, `end_time`, `customer.full_name`, `customer.phone`, `payment_status`, `balance`, `is_finished`), `free_slots[]`, `totals`.

## Estados

- Carga: `Skeleton` de la lista.
- Vacío: "No hay reservas para hoy" y la lista de horarios libres.
- Error: mensaje con reintentar.

## Contenido

- Título con la fecha de hoy en texto ("Miércoles 9 de diciembre").
- Totales del día para todos los roles (DA-11): reservas, cobrado por Yape, cobrado en efectivo y falta cobrar. Cuatro cuadros con nombre y cifra, sin íconos; "Falta cobrar" en color de pendiente si es mayor que cero (UI-04).
- Lista de reservas en orden de hora: hora inicio a fin, cliente, estado de pago y saldo si no es cero. "Finalizada" en texto si ya pasó. Cada fila abre `/reservations/:id`. Cuando la lista mide 42rem o más, va como tabla con títulos (Hora, Cliente, Estado, Pago, Falta cobrar), con las cinco columnas del mismo ancho: el estado siempre ("Reservada" o "Finalizada") y el monto que falta en todas las filas (S/ 0.00 en gris si ya pagó), con la misma letra. Más angosta, cada fila se apila y "Falta cobrar" sale solo si es mayor que cero.
- "Hoy" es el día de calendario de Lima, de 00:00 a 00:00 (ADR-18): a la 01:00 ya se ve el día nuevo. El título dice la fecha de hoy.
- Horarios libres: tramos seguidos que aún no terminaron, en 12 horas ("4:00 – 7:00 pm", "8:00 pm – 12:00 am"). Cada tramo es un enlace a `/reservations/new?date=<fecha>&start=<inicio del tramo>`, que propone 1 hora y el monto con la tarifa.
- Acción principal: "Nueva reserva".

## Escritorio y móvil

- Móvil: totales arriba en dos columnas, luego reservas como filas planas, luego horarios libres.
- Escritorio: reservas a la izquierda y horarios libres en columna a la derecha.

## Textos

`shared/i18n/es/home.ts`, `shared/i18n/es/reservation.ts`.

## Criterios de aceptación

- CA-01 A las 23:30 de Lima con el dispositivo en otra zona, se muestra el día de la fecha de Lima.
- CA-06 A la 01:00 se ve el día nuevo; la noche anterior se consulta en Alquileres.
- CA-02 El trabajador ve los totales de hoy igual que el administrador (DA-11), y ninguna pantalla le muestra acumulados de otros días.
- CA-03 Tocar un horario libre abre el formulario con fecha y hora ya elegidas.
- CA-04 A 360 px no hay desplazamiento horizontal y cada fila mide al menos 44 px de alto.
- CA-05 Se recorre con teclado y el foco se ve.
