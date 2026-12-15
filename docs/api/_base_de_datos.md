# Base de datos

PostgreSQL. Existente desde el 2026-12-10 (PEN-06): modelos en `api/app/modules/<modulo>/models.py` (reunidos en `api/app/models.py`) y migración inicial `api/migrations/versions/2026_12_10_0041-dee745480ded_initial_schema.py`, aplicada en la base local `kiara`. Las reglas que garantiza la base se prueban en `api/tests/test_schema.py`.

Además de lo de abajo, existen dos restricciones no listadas antes: `ck_users_username_lowercase` (el usuario se guarda en minúsculas) y `ck_customers_full_name_length` (nombre de 2 caracteres o más).

## Convenciones

- MD-01 Claves primarias `id bigint` generadas por identidad. Nombres de tablas en plural e inglés.
- MD-02 Fechas y horas como `timestamptz` (UTC en la base). La API las convierte desde y hacia America/Lima (GEN-09).
- MD-03 Montos `numeric(10,2)` (GEN-10).
- MD-04 Enumeraciones como `text` con `CHECK`, no tipos `ENUM` de PostgreSQL (más fáciles de migrar).
- MD-05 Toda tabla tiene `created_at` y `updated_at` (`timestamptz`, por defecto `now()`).
- MD-06 Nombres de restricciones por la convención de `app/core/db.py` (existente).
- MD-07 Nada se borra físicamente si tiene historia: usuarios se desactivan, reservas y pagos se anulan.

## Tablas

### users

- MD-10 `username text` único, guardado en minúsculas; `full_name text`; `password_hash text` (argon2); `role text` en (`superadmin`, `admin`, `staff`); `is_active boolean` por defecto `true`.
- MD-11 La migración `6622c7e7a89b` crea los usuarios iniciales: los dos superadmin de los desarrolladores y la cuenta `admin` de la dueña. Solo guarda el hash argon2; si el usuario ya existe no lo toca (ADR-17). La migración `68b35bc27edb` (2026-12-14) cambia la contraseña de la cuenta `kiara` por una elegida por el usuario, solo si sigue con la del seed; su bajada restaura el hash del seed.

### courts

- MD-20 `name text` único; `hourly_rate numeric(10,2)` mayor o igual a 0, solo para sugerir el monto (ADR-15); `slot_minutes smallint` por defecto 30; `min_duration_minutes smallint` por defecto 30; `default_duration_minutes smallint` por defecto 60 (DA-03, ADR-14); `is_active boolean`.
- MD-21 La primera migración crea una cancha "Cancha 1" con `hourly_rate` 40.00 y los demás valores por defecto.
- MD-22 Retirado: `opens_at` y `closes_at` como horario obligatorio (ADR-14).
- MD-23 Cambiar la tarifa es una migración de datos; no hay pantalla para eso (DA-20).
- MD-24 Retirados el 2026-12-13: `day_view_start` y `day_view_end` (la jornada de 15:00 a 02:00). La migración `5b960a25f266` los borra; las vistas del día usan el día completo (ADR-18).

### court_rates

- MD-25 Retirado antes de implementarse (ADR-15).
- MD-26 Retirado.
- MD-27 Retirado.

### customers

- MD-30 `full_name text`; `phone text` único, 9 dígitos (DA-13); `notes text` nulo.
- MD-31 Índice para buscar por nombre sin distinguir mayúsculas (`lower(full_name)`).

### reservations

- MD-40 `court_id` FK a `courts`; `customer_id` FK a `customers`; `starts_at`, `ends_at` `timestamptz`; `price numeric(10,2)` mayor o igual a 0; `status text` en (`active`, `cancelled`); `notes text` nulo.
- MD-41 Anulación: `cancelled_at timestamptz`, `cancelled_by` FK a `users`, `cancel_reason text`. `CHECK`: si `status = 'cancelled'` los tres son no nulos.
- MD-42 Auditoría mínima: `created_by` y `updated_by` FK a `users`.
- MD-43 `CHECK (ends_at > starts_at)`.
- MD-44 Sin cruces (ADR-08): `CREATE EXTENSION IF NOT EXISTS btree_gist;` y `EXCLUDE USING gist (court_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE (status = 'active')`. El intervalo `[)` permite que una reserva termine a las 19:00 y otra empiece a las 19:00.
- MD-45 Índice por `starts_at` para filtrar por fechas.

### payments

- MD-50 `reservation_id` FK a `reservations`; `amount numeric(10,2)` mayor que 0; `method text` en (`yape`, `cash`); `paid_at timestamptz`; `created_by` FK a `users`.
- MD-51 Anulación de pago: `voided_at`, `voided_by`, `void_reason`, con el mismo `CHECK` de MD-41.
- MD-52 Índice por `reservation_id`.

## Valores calculados (no se guardan)

- MD-60 `paid_amount` = suma de pagos no anulados de la reserva.
- MD-61 `payment_status`: `pending` si `paid_amount` = 0; `partial` si está entre 0 y `price`; `paid` si es igual a `price`. Si `price` = 0, `paid`.
- MD-62 `balance` = `price - paid_amount`. Nunca negativo: la API rechaza pagos que lo excedan (SPEC-05).

## Migraciones

- MD-70 Se generan con `uv run alembic revision --autogenerate -m "<tema>"` y se revisan a mano. La extensión y la restricción de exclusión se escriben a mano (B-23).
- MD-71 Una migración aplicada no se edita: se corrige con otra nueva.
- MD-72 Se aplican en Railway con `preDeployCommand` (IN-11).
