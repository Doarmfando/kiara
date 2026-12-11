# SPEC-13 Inicio del día

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-10, RQ-08, PEN-13, SPEC-06, DA-11.
Slices: `pages/home`, `entities/reservation`.

## Objetivo

Al entrar, cualquier usuario ve de inmediato las reservas de hoy (hora de Lima) y los horarios libres, sin elegir filtros, y los totales de la jornada actual (todos los roles; nada acumulado de otros días).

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
- Totales de la jornada para todos los roles (DA-11): reservas, cobrado Yape, cobrado efectivo, saldo pendiente. En una fila de cifras, sin tarjetas anidadas (UI-04).
- Lista de reservas en orden de hora: hora inicio a fin, cliente, estado de pago y saldo si no es cero. "Finalizada" en texto si ya pasó. Cada fila abre `/reservations/:id`.
- "Hoy" es la jornada en curso, de 15:00 a 02:00 (ADR-16): a la 01:00 se sigue viendo la noche que empezó el día anterior. El título dice la fecha de la jornada.
- Horarios libres: bloques de 30 minutos de la jornada; cada uno es un enlace a `/reservations/new?date=<fecha del bloque>&start=<hora>`, que propone 1 hora y 40.00 soles.
- Acción principal: "Nueva reserva".

## Escritorio y móvil

- Móvil: totales arriba en dos columnas, luego reservas como filas planas, luego horarios libres.
- Escritorio: reservas a la izquierda y horarios libres en columna a la derecha.

## Textos

`shared/i18n/es/home.ts`, `shared/i18n/es/reservation.ts`.

## Criterios de aceptación

- CA-01 A las 23:30 de Lima con el dispositivo en otra zona, se muestra la jornada de la fecha de Lima.
- CA-06 A la 01:00 se ve la jornada que empezó a las 15:00 del día anterior, con sus reservas de madrugada.
- CA-02 El trabajador ve los totales de hoy igual que el administrador (DA-11), y ninguna pantalla le muestra acumulados de otros días.
- CA-03 Tocar un horario libre abre el formulario con fecha y hora ya elegidas.
- CA-04 A 360 px no hay desplazamiento horizontal y cada fila mide al menos 44 px de alto.
- CA-05 Se recorre con teclado y el foco se ve.
