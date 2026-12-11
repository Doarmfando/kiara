# Datos y contrato con la API

Contrato único en `docs/api/arquitectura/api.md`. Implementado el 2026-12-10: cliente en `shared/api/client.ts` (con `withQuery` y `download`), claves y consultas en cada `entities/<x>/api`. Proxy de desarrollo de `/api` en `front/vite.config.ts`.

## Cliente HTTP

- `shared/api/client.ts` es el único archivo que llama a `fetch` (FE-02).
- Rutas relativas `/api/...` (mismo origen, ADR-07); `credentials: 'same-origin'` para enviar la cookie.
- Envía y recibe JSON; las escrituras llevan `Content-Type: application/json`.
- 204 sin cuerpo devuelve `undefined`.
- Cualquier respuesta no 2xx lanza `ApiError` con `status`, `code`, `message` y `details`.
- Descarga de archivos (Excel): función `download(path)` en el mismo cliente que lee `Content-Disposition` y usa `URL.createObjectURL`.

## Tipos

- Tipos del contrato alineados con los esquemas del backend, sin `any`, uno por entidad (`entities/<x>/model/types.ts`).
- Montos llegan como cadena (`"80.00"`) y se muestran con `Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })`. Para sumar en pantalla no se usa `parseFloat` en cadena: los totales los da el backend.
- Validación de respuestas en el borde con zod: solo para formularios por ahora; respuestas sin validar en tiempo de ejecución (se confía en el contrato tipado).

## Estado del servidor

TanStack Query (ADR-11). Claves por entidad:

- `['me']`.
- `['availability', date, courtId]`.
- `['courts']` (incluye `hourly_rate` para proponer el monto, SPEC-08).
- `['report-columns']`.
- `['reservations', filtros]`, `['reservation', id]`.
- `['dashboard', 'today']`.
- `['customers', q]`.
- `['users', filtros]`, `['user', id]`.

Invalidaciones:

- Crear, editar o anular reserva: `reservations`, `reservation/id`, `availability` y `dashboard`.
- Registrar o anular pago: `reservation/id`, `reservations` y `dashboard`.
- Usuarios: `users` y `user/id`.

Inicio refresca cada 60 segundos y al volver a la pestaña, para que dos personas vean los mismos horarios.

## Estado de pantalla

`useState` y la URL. Sin store global salvo ADR.

## Errores

El texto de cada error sale de `shared/i18n/es/errors.ts` por su `code`. `SLOT_TAKEN` muestra "Ese horario acaba de ocuparse" y refresca la disponibilidad.

## Fechas y horas

- Fechas como cadena `AAAA-MM-DD`; nunca `new Date('AAAA-MM-DD')` (B-09).
- Toda fecha y hora se muestra con `Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima' })`, sin depender de la zona del dispositivo (B-16).
- "Hoy" se calcula en `shared/lib/dates.ts` con la zona de Lima.

## Almacenamiento local

En `localStorage` solo la preferencia de tema, cuando exista (DA-10). Nunca sesión ni datos del negocio. Las variables `VITE_*` son públicas (B-11).
