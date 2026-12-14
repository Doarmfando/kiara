# Decisiones

Texto completo en `ADR.md`.

## Índice de ADR

- ADR-01 Monorepo con `api/`, `front/` y `docs/`. Aceptada.
- ADR-02 Backend con FastAPI, SQLAlchemy 2, Alembic y uv. Aceptada.
- ADR-03 Frontend con React, TypeScript, Vite y pnpm. Aceptada.
- ADR-04 Feature-Sliced Design en el frontend. Aceptada.
- ADR-05 Tailwind CSS v4 y shadcn/ui, colores solo por tokens. Aceptada.
- ADR-06 Diseño adaptable, móvil primero. Aceptada.
- ADR-07 Mismo origen: Caddy sirve el front y reenvía `/api` por la red privada. Aceptada.
- ADR-08 Cruces de horario impedidos por la base de datos. Aceptada.
- ADR-09 Estado de reserva separado del estado de pago; pagos en su propia tabla. Aceptada.
- ADR-10 Excel generado en el backend con openpyxl. Aceptada.
- ADR-11 Librerías del frontend para router, datos, formularios y textos. Aceptada, sin instalar.
- ADR-12 Despliegue en Railway con Dockerfile por servicio. Aceptada.
- ADR-13 Tarifas en tabla propia; el monto sugerido no es obligatorio. Reemplazada por ADR-15.
- ADR-14 Reservas por hora de inicio y duración, sin horario de atención obligatorio. Aceptada.
- ADR-15 Tarifa única en la cancha; el formulario propone el monto. Aceptada.
- ADR-16 Jornada de la tarde a la madrugada para las vistas del día. Reemplazada por ADR-18.
- ADR-17 Usuarios iniciales en una migración de datos, solo con hash. Aceptada.
- ADR-18 Día de 24 horas, sin jornada, y horas escritas a mano. Aceptada.

## Decisiones abiertas (DA)

Cada una tiene un valor por defecto para no frenar el trabajo; se usa hasta que el usuario responda.

- DA-01 Resuelta el 2026-12-10: el trabajador solo accede al CRUD de alquileres y a Inicio con lo necesario para estar enterado. No ve Gestión de usuarios, ni exportar Excel, ni ganancias acumuladas; solo la información del día actual, incluidos sus totales (DA-11).
- DA-02 Resuelta el 2026-12-10: no hay horario de atención ni duración fijos. Al registrar, el formulario propone 1 hora desde la hora de inicio; hora de inicio y de fin se cambian libremente (30 minutos, 2 horas 30 o más) y una reserva puede pasar de medianoche. Queda abierto solo el rango que Inicio muestra como horarios libres (DA-19).
- DA-03 Resuelta el 2026-12-10: duración propuesta 1 hora; horas en pasos de 30 minutos; duración mínima 30 minutos.
- DA-04 ¿Cuántas canchas hay? Por defecto una; el modelo admite varias.
- DA-05 Resuelta el 2026-12-10: 40 soles por hora, nunca cambia por franja; generalmente se alquila por hora. El formulario propone el monto y la dueña lo edita libremente siempre (ADR-15).
- DA-06 ¿Se aceptan adelantos (pagos parciales)? Por defecto sí.
- DA-07 Resuelta el 2026-12-10: administrador siempre; trabajador solo si la reserva no tiene pagos.
- DA-08 Resuelta el 2026-12-10: al abrir "Descargar reporte" se pregunta el rango de fechas y si quiere incluir las anuladas; por defecto no. Además se eligen las columnas, con las principales marcadas.
- DA-09 Color de marca y logo. Por defecto tema neutro de shadcn/ui.
- DA-10 Modo oscuro. Por defecto más adelante: los tokens ya existen, sin botón para cambiarlo.
- DA-11 Resuelta el 2026-12-10 y precisada el mismo día: el trabajador usa principalmente el CRUD de alquileres; en Inicio ve los totales solo del día actual (cobrado Yape, efectivo, saldo pendiente), nunca acumulados de otros días. No descarga Excel ni crea usuarios.
- DA-12 Resuelta el 2026-12-10: sí, se pueden registrar reservas en fechas pasadas, para todos los roles.
- DA-13 Resuelta el 2026-12-10: teléfono obligatorio siempre (9 dígitos) y único. Existente en la base (`ck_customers_phone_format`, `uq_customers_phone`).
- DA-14 Resuelta el 2026-12-10: el administrador crea administradores y trabajadores, nunca superadmins.
- DA-15 Resuelta el 2026-12-10: sin límite de intentos de inicio de sesión.
- DA-16 Pruebas del frontend: Vitest con Testing Library y Playwright para recorridos. Propuesto, sin instalar.
- DA-17 Linter de FSD (Steiger). Propuesto, sin instalar; mientras tanto, búsquedas con `rg`.
- DA-18 Dominio propio. Opcional; el diseño de ADR-07 funciona con el dominio de Railway.
- DA-19 Resuelta el 2026-12-10 y cambiada el 2026-12-13: no hay horario. Se trabaja a cualquier hora, hasta las 4 de la mañana y también de mañana; las vistas del día usan el día de calendario completo (ADR-18). Se retiró `courts.day_view_end`.
- DA-20 Resuelta el 2026-12-10: no se gestionan tarifas en el sistema. Si cambia, la dueña avisa y los desarrolladores actualizan `courts.hourly_rate`.
