# Reglas del backend

Una regla con ID se cambia primero aquí y después en el código. Generales en `docs/reglas/REGLAS.md`.

## API

- API-01 Capas: el router valida, llama al servicio y responde. Reglas en `service.py`; datos en `models.py`.
- API-02 Cada endpoint tiene esquema de entrada y salida en `schemas.py`. Nunca se devuelve un modelo tal cual.
- API-03 Errores con forma fija `{code, message, details}`. `code` estable y en mayúsculas; nunca trazas, SQL ni datos internos.
- API-04 400 entrada inválida, 401 sin sesión, 403 sin permiso, 404 no existe o no es visible, 409 conflicto de estado u horario.
- API-05 Permisos dentro del servicio: rol y, si aplica, propiedad. Ocultar algo en el front no protege nada.
- API-06 Listas paginadas con `page` y `page_size` (máximo 100). Respuesta con `items`, `page`, `page_size`, `total`, `total_pages`.
- API-07 Toda escritura corre en una transacción y guarda quién la hizo (`created_by`, `updated_by`, `cancelled_by`, `voided_by`).
- API-08 Fechas en ISO 8601. La base guarda UTC; la API recibe y entrega hora de America/Lima.
- API-09 Sin consultas N+1 al listar: relaciones con `selectinload` o `joinedload`; suma de pagos en una sola subconsulta.
- API-10 Un cambio que rompe el contrato se anota primero en la spec y en `api.md`, y se avisa al front.
- API-11 Autenticación por cookie `HttpOnly` con JWT (ADR-07), descrita en `api.md`.

## Código

- BE-01 Python 3.13 con anotaciones de tipo en toda función pública.
- BE-02 Montos con `Decimal`, nunca `float`.
- BE-03 Fechas siempre con zona (`datetime` aware). Prohibido `datetime.now()` y `datetime.utcnow()` sin zona: usar `app/core/timezone.py`.
- BE-04 Sin rutas absolutas ni valores de entorno en el código: todo por `Settings`.
- BE-05 Una migración aplicada no se edita.
- BE-06 Pruebas contra PostgreSQL real, con datos sintéticos (B-26).
- BE-07 Contraseñas solo con hash argon2; nunca se devuelven ni se registran en logs.
- BE-08 `/api/docs` y `/api/openapi.json` desactivados cuando `ENVIRONMENT=production`.
- BE-09 Ruff es el formato y el lint: `ruff format` y `ruff check` sin errores.

## Negocio

- BE-20 Ninguna reserva activa se cruza con otra de la misma cancha (ADR-08). El servicio consulta antes y la base lo garantiza.
- BE-21 Una reserva empieza en un múltiplo de `slot_minutes` (30) y dura un múltiplo de `slot_minutes`, como mínimo `min_duration_minutes` (30). No hay horario de atención obligatorio y puede pasar de medianoche (ADR-14).
- BE-27 El backend no impone precio: guarda el `price` que envía el usuario (mayor o igual a 0). La sugerencia `hourly_rate × minutos / 60` la calcula el formulario con el `hourly_rate` de la cancha (ADR-15).
- BE-28 "Hoy" en las vistas del día es el día de calendario de Lima, de 00:00 a 00:00 del día siguiente (`day_bounds`, ADR-18). Cambiado el 2026-12-13: ya no hay jornada.
- BE-29 El listado de reservas del trabajador es siempre el de hoy: la API ignora sus fechas y `all_dates`. Superadmin y administrador eligen fechas o piden `all_dates=true` para ver todas. El detalle de una reserva de otro día sigue abierto para todos.
- BE-30 Borrar un cliente: solo superadmin y administrador (403 para el trabajador), y solo si no tiene ninguna reserva, ni anulada (409 `CUSTOMER_HAS_RESERVATIONS`). Así no se pierde historia ni datos del reporte. La base también lo impide (clave foránea sin borrado en cascada).
- BE-22 Una reserva anulada no se edita ni recibe pagos (`RESERVATION_NOT_EDITABLE`).
- BE-23 La suma de pagos no anulados no supera el precio (`PAYMENT_EXCEEDS_BALANCE`). Bajar el precio por debajo de lo pagado también es 409.
- BE-24 El trabajador no gestiona usuarios ni descarga reportes (403).
- BE-25 El administrador no ve, no crea ni modifica superadmins; crea y edita administradores y trabajadores (DA-14). Nadie se desactiva ni se cambia el rol a sí mismo (`CANNOT_CHANGE_SELF`).
- BE-26 Anular reserva: administrador siempre; trabajador solo si no tiene pagos (`RESERVATION_HAS_PAYMENTS`, DA-07). Anular pago: solo administrador y superadmin.
