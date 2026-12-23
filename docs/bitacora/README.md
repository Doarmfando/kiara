# Bitácora

Entradas en orden descendente. Sin secretos, rutas personales ni datos reales.

## 2026-12-22 (America/Lima) Clientes: misma barra de filtros que Alquileres

- Tarea: §13.4, PEN-20. Pedido (con captura de la barra de Alquileres): "quita esto Puedes escribirlo con espacios: 999 000 001. no seas pndejo agrega el mismo componente para filtros q hay en alquileres para clientes asegurate q funcione todo".
- Hecho: la barra y el buscador de Alquileres pasaron a `shared/ui/filter-bar.tsx` (`FilterBar` y `SearchFilter`), y los usan Alquileres y Clientes. Alquileres no cambia: mismas clases, ids y comportamiento (busca al salir del campo, "Limpiar filtros"). Clientes muestra "Limpiar filtros" y un vacío propio cuando hay búsqueda. Quitada la ayuda del teléfono.
- Verificación: `pnpm lint` 0 avisos y `pnpm build` correcto. Recorrido automático en Edge sin ventana contra la app levantada, con dos usuarios temporales (administrador y trabajador) creados en la base local y borrados al final, igual que los clientes de prueba: entrar, menú, barra (buscador de 320 px en las dos pantallas), teléfono inválido, crear con espacios, buscar, vacío y limpiar, teléfono repetido, editar, borrar, borrar un cliente con alquileres (bloqueado), 360 px sin desplazamiento y controles de 44 px, y el trabajador sin "Borrar cliente" (la API le da 403). 16 de 16 pasos, sin errores de consola. Las primeras corridas fallaron por el guion (esperas), no por la app.

## 2026-12-22 (America/Lima) Pantalla de clientes

- Tarea: §13, PEN-20. Pedido: "broder falta el crud de clientes empieza".
- Antes: la API ya listaba, creaba y editaba clientes, pero no había pantalla propia (solo se usaban desde el formulario de alquiler) ni forma de borrar (SPEC-03 decía "No se borran clientes en esta versión").
- API: `GET /api/customers/{id}` y `DELETE /api/customers/{id}` (204). Borrar solo S y A, y solo si el cliente no tiene reservas, ni anuladas: 409 `CUSTOMER_HAS_RESERVATIONS` (BE-30). La comprobación va en el servicio; si una reserva entra justo antes, la clave foránea lo frena (`FOREIGN_KEY_VIOLATION` en `app/core/db.py`). Cuatro pruebas nuevas (SPEC-03 CA-05 a CA-08) y ampliada la de sesión.
- Front: "Clientes" en el menú para los tres roles, entre Alquileres y Usuarios. Rutas `/customers`, `/customers/new` y `/customers/:id/edit`; slice `features/customer-manage` (formulario único para nuevo y editar, diálogo de borrar), `entities/customer` con `customerKeys`, `useCustomers` y `useCustomer`, y `api.delete` en el cliente HTTP. Editar un cliente refresca también los alquileres. SPEC-17.
- Decisión propia, sin confirmar con el usuario: el trabajador no borra clientes (no ve el botón y la API responde 403).
- Verificación: `ruff check` y `ruff format --check` sin errores; la app importa. `pnpm lint` 0 avisos, `pnpm build` correcto y búsquedas de importaciones de FSD vacías. Las pruebas de la API no se corrieron al principio: la instancia local de PostgreSQL estaba apagada y no se encendió sin pedido. No se revisó en el navegador.
- Después: "ok levantalo para yo pdoer verlo". La instancia `kiara` no encendía: un PostgreSQL instalado como servicio de Windows ocupa el puerto 5432 (B-38); antes, las pruebas fallaban por contraseña porque entraban a ese servidor. No se tocó ese servicio: `kiara` se encendió en el puerto 5433 y la API se apuntó ahí con variables de entorno de la terminal, sin cambiar `api/.env`. 107 pruebas pasan; `alembic check` sin cambios pendientes (la base sigue en `68b35bc27edb`, sin migración nueva). API en 8000 y front en 5173: `/api/health` responde directo y por el proxy, `/customers` carga y `/api/customers` sin sesión da 401.

## 2026-12-14 (America/Lima) Primer despliegue en Railway

- Tarea: §12.2, PEN-05. Pedido: "ayudame a desplegar todo en railway tanto front como back".
- Hecho: proyecto `kiara` con `Postgres`, `api` y `front` desde la CLI (actualizada a 5.83.0 porque la 5.49.5 no aplicaba cambios). Configuración cargada en Railway: carpeta, Dockerfile, rutas vigiladas, `alembic upgrade head` antes de arrancar, chequeo en `/api/health` y variables (IN-10 a IN-30). `JWT_SECRET` generado en la laptop y enviado directo, sin mostrarse. Dominio de Railway para `front` en el puerto 8080.
- Incidentes: Railway ya no lee `railway.json` en servicios nuevos (B-36). La primera base se borró junto con su volumen porque su contraseña apareció en la salida de un comando; la actual nunca se mostró. La API corrió las tres migraciones en la base nueva y arrancó, pero no pasó el chequeo de salud: escuchaba solo en IPv6 y Railway entra por IPv4 (B-35). Corregido con `app/serve.py` (socket de doble pila) y `python -m app.serve` en el Dockerfile.
- Verificación: el front responde 200 por su dominio. `app/serve.py` probado en local un momento: responde por `127.0.0.1` y `[::1]`. 103 pruebas y ruff sin errores.
- Después: "comitea y pushea, ademas revisa los logs de railway antes de hacer o suponer un arreglo". Antes del commit, los logs de red de Railway confirmaron B-35: cada intento del chequeo llegaba al puerto 8000 y la API solo devolvía paquetes de 54 bytes (rechazo), sin ninguna respuesta HTTP. Commit `0ab9b12` y push. Railway dejó el despliegue en "NEEDS_APPROVAL" porque el autor del commit en GitHub no es miembro del espacio de Railway (B-37); se aprobó desde el panel. Logs del despliegue nuevo: corrió `68b35bc27edb`, el chequeo entró por IPv4 y respondió 200. Por el dominio del front: la página 200, `/api/health` `{"status":"ok"}`, login de `kiara` 200 y `me` con rol `admin`.

## 2026-12-14 (America/Lima) Contraseña de kiara antes de desplegar

- Tarea: §12.1. Pedido: "ojo antes de desplegar , hagamos algo con los usuarios ok?", y cambiar la contraseña de la cuenta kiara "tanto para las migraciones como para la bd" (la contraseña y el dato personal con que se arma no se copian aquí).
- Hecho: migración de datos `68b35bc27edb` que cambia el hash de `kiara` solo si sigue con el del seed (así no pisa una contraseña cambiada desde la app); la bajada restaura el del seed. El hash se generó con `hash_password` de la app, pasando la contraseña por una variable de entorno, sin escribirla en archivos. Prueba nueva `test_admin_no_longer_has_seed_password`. El usuario sigue siendo `kiara`.
- Decisión: no se editó la migración del seed porque ya está aplicada. Se avisó al usuario que una contraseña armada con un dato personal es fácil de adivinar y que la dueña puede cambiarla desde Usuarios.
- Verificación: aplicada en `kiara`, la contraseña nueva entra y la del seed ya no; bajada y subida comprobadas. 103 pruebas, `ruff check` y `ruff format --check` sin errores, `alembic check` sin cambios pendientes. PostgreSQL local tuvo que recuperarse de un apagado brusco al encender.

## 2026-12-13 (America/Lima) Buscador y filas de Inicio

- Tarea: §11.10, PEN-19. Pedido: "esa barra de busqueda de cliente no rompe diseñO? y revisa esa otra cosa a ver si rompe diseño".
- Hecho: en Alquileres el buscador tiene ancho fijo (`@3xl:w-80`) y ya no se estira hasta el borde. En Inicio, la lista de reservas es su propio contenedor (`@container/list`) y desde 42rem usa columnas fijas; "Finalizada", el estado de pago y "Falta cobrar" quedan alineados entre filas.
- Verificación: `pnpm lint` 0 avisos, `pnpm build` correcto, las clases nuevas están en el CSS generado y el servidor de desarrollo entrega los dos archivos actualizados (B-21). No se revisó en el navegador.
- Después: "y ese falta cobrar? no lo sigue rompiendo?": la lista de Inicio pasó a tabla con títulos (Hora, Cliente, Estado, Pago, Falta cobrar), con el estado y el monto en todas las filas. "esta peor el filtro mira": el grupo de Estado, Pago y buscador, de ancho automático, se partía por dentro (B-22); ahora todos los filtros son hijos directos de una sola fila. Luego, "pero el espacio entre columnas de http://localhost:5173/ no deben estar separadas dinamicamente ? equitativamente?": las cinco columnas de la tabla de Inicio se reparten el ancho por igual (`minmax(...,1fr)`), en lugar de dejar todo el sobrante al cliente. Después, "ahora en alquileres": la tabla de Alquileres pasó a `table-fixed` (columnas del mismo ancho, "Acciones" de 6rem), Fecha, Hora y Teléfono con la misma letra que el resto y más aire entre "Falta cobrar" y "Pago". Por último, "las cabeceras de las columnas no estan centradas respecto a sus columnas" y "en ninguna de las vistas": `TableHead` y `TableCell` de `shared/ui/table.tsx` centran por defecto (Alquileres y Usuarios), Usuarios también pasó a `table-fixed`, y la tabla de Inicio centra títulos y datos desde 42rem (UI-05). Mismas verificaciones; sin navegador.
## 2026-12-13 (America/Lima) Horas en 12 horas

- Tarea: §11.9, PEN-19. Pedidos: "las horas deben ser en el otro formato de nomueros de hasta 12" y "seria am y pm colocar falta".
- Hecho: nuevo `shared/ui/time-input.tsx` (texto más botones "am" y "pm") en lugar del campo `type="time"`, que mostraba 24 horas por el idioma del equipo. Entiende "7", "730", "7:30", "7:30 pm" y "19:30", y entrega "HH:MM" de 24 horas. En `shared/lib/dates.ts`: `clock12`, `formatTime`, `formatClockRange` y `parseTime12`; `formatTimeRange` y `formatDateTime` muestran 12 horas, así que cambian a la vez el listado, el detalle, los pagos, Inicio, el resumen del formulario y la imagen para compartir. Textos en `shared/i18n/es/time.ts`. En el formulario la fecha va sola y las dos horas debajo, en dos columnas, para que entren los botones.
- Decisión: "am" y "pm" como los escribió el usuario. El campo vacío empieza en "pm". Mientras se escribe solo se envía una hora completa, para que la hora de fin no salte. El Excel sigue en 24 horas.
- Verificación: `tsc -b`, `pnpm lint` 0 avisos, `pnpm build` correcto y una prueba suelta de la lectura de horas y los rangos. No se revisó en el navegador.
- Después: el usuario vio "Algo salió mal" al tocar un horario libre de Inicio. El código estaba bien; el servidor de desarrollo servía una versión a medias del resumen del formulario (B-21). Se volvieron a guardar los archivos cambiados y se comprobó que el servidor entrega la versión actual.
## 2026-12-13 (America/Lima) Correcciones, partes 2 a 8

- Tarea: §11.2 a §11.8, PEN-19 partes 2 a 8. Pedido: "DALE AVANZA TODO".
- Hecho (front): sin el ojo de Edge en el login; estados como palabra de color (`StatusBadge` sin ícono ni fondo; tokens `*-surface` retirados, `--warning` nuevo); barra lateral de shadcn restaurada, barra de arriba sin título, sin avatar (se borró `initials-avatar.tsx`) y pie con "Powered by ATLAS"; espacios y alturas de shadcn (32 px en laptop, 44 px en celular). Formulario de reserva con hora de inicio y de fin escritas (`type="time"`), sin "Otra hora", con duración, "termina al día siguiente", lista "Ya reservado este día" y aviso de cruce al momento; un adelanto de 0 ya no se envía como pago. Inicio con totales sin íconos y horarios libres en tramos. Alquileres con filtros en una fila, "Ver todo" para S y A y "Reservas de hoy." para el trabajador.
- Hecho (API): ADR-18 reemplaza a ADR-16. `day_bounds` en `core/timezone.py`; se retiraron `journey_bounds`, `current_journey_date` y las columnas `courts.day_view_start` y `day_view_end` (migración `5b960a25f266`, aplicada en `kiara`). Disponibilidad con los 48 bloques del día y las reservas de las 24 horas siguientes; Inicio por día de calendario con `free_slots` en tramos y sin `journey_*`. Listado: `all_dates` para S y A, y el trabajador siempre hoy (BE-29).
- Decisión: la hora de inicio define la fecha (una reserva a la 01:00 lleva la fecha de ese día); a la 01:00 Inicio ya muestra el día nuevo. Las horas fuera de :00 y :30 se avisan al guardar, no mientras se escriben, para no marcar error a media escritura.
- Docs: ADR-18, BE-28 y BE-29, MD-24, DA-19, RQ-19, SPEC-03, SPEC-04, SPEC-06, SPEC-11, SPEC-13, SPEC-14, `api.md`, UI-01, TM-08 y el plan.
- Verificación: API 102 pruebas, `ruff check` y `ruff format --check` sin errores, `alembic check` sin cambios pendientes. Front `tsc -b`, `pnpm lint` 0 avisos y `pnpm build` correcto (sigue el aviso conocido de tamaño, B-20). No se revisó en el navegador.
## 2026-12-13 (America/Lima) Correcciones, parte 1: compartir reserva

- Tarea: §11.1, PEN-19 parte 1. Pedido: "DALE GO".
- Hecho: en `features/share-reservation` se quitaron los interruptores "Mostrar nombre del cliente" y "Mostrar información de pago". `reservationTicket` ya no recibe opciones ni lleva datos de pago; el título de la reserva vigente es siempre "¡Tu cancha está reservada!". El dibujo (`generate-ticket-image.ts`) perdió la sección de pago y la variante compacta. Se borraron de `share-reservation.ts` los textos de pago, de los interruptores y "¡Ya tenemos cancha!", y los íconos `check` y `dollar` del canvas. Nota en SPEC-14.
- Verificación: `pnpm lint` 0 avisos, `pnpm build` correcto y una búsqueda sin restos de lo borrado. No se revisó en el navegador.

## 2026-12-13 (America/Lima) Plan de correcciones de diseño

- Tarea: §11.0; nuevo PEN-19.
- Hecho: se levantaron PostgreSQL (con `pg_ctl`; se recuperó solo de un apagado brusco), la API y el front tras el pull del commit de diseño del 2026-12-12. Se revisó ese commit (86 archivos del front) contra las cinco capturas del usuario. Plan en siete partes en `docs/front/correcciones_mi_causita/README.md`, con el pedido tal como llegó y las capturas.
- Decisión: las capturas se guardaron con la contraseña del login y los teléfonos de los clientes tapados. La carpeta va en `docs/front/` y no en `front/`, porque la documentación vive en `docs/`. La parte 6 (trabajador limitado al día) cambia un permiso, así que va también en la API.
- Verificación: no se tocó código. `/api/health` respondió directo y por el proxy del front.
- Después: el usuario respondió las decisiones 3a, 3b, 4a, 6a y 6b, y pidió quitar el horario de 3 pm a 2 am (trabajo a cualquier hora, también de madrugada y en la mañana), quitar "Otra hora" y escribir la hora. Se agregó la parte 8. Para la hora se eligió un campo escrito y no una lista. ADR-16 se reemplazará al hacer esa parte.
- Pendiente: el visto bueno del usuario para cada parte.

## 2026-12-11 (America/Lima) Ejecución local

- Tarea: §10.
- Hecho: se instaló lo fijado por el proyecto y se preparó una base de desarrollo nueva con PostgreSQL 18 en el puerto 5433, ya que esta copia no tenía la base anterior y el puerto 5432 estaba ocupado. Se aplicaron las migraciones y se levantaron la API y el frontend en 127.0.0.1.
- Verificación: la base contiene las cuentas iniciales. Respondieron la página de acceso, la API y la conexión del frontend con la API. No se inició sesión.

## 2026-12-10 (America/Lima) Botón de menú en escritorio

- Tarea: §9.4.
- Hecho: la barra superior de `AppShell` ya no se oculta en escritorio; ahí solo lleva el botón de menú (`SidebarTrigger`), que oculta y muestra la barra lateral (modo `offcanvas` de shadcn; también con Ctrl+B). En celular sigue igual, con el nombre de la app. Texto del botón: `nav.toggleMenu` ("Mostrar u ocultar el menú") en lugar de `nav.openMenu`. Actualizados SPEC-11, `responsive.md` y `componentes.md`.
- Decisión: al recargar, la barra lateral vuelve a mostrarse. El componente de shadcn guarda la elección en una cookie, pero en esta app nadie la lee; no se agregó.
- Verificación: `pnpm lint` 0 avisos y `pnpm build` correcto. No se revisó en navegador.

## 2026-12-10 (America/Lima) Logo de Atlas en la barra lateral

- Tarea: §9.2.
- Hecho: `front/public/logo-atlas.webp` (copiado del proyecto de la landing de Atlas) se muestra en la cabecera de la barra lateral en lugar del texto "Kiara", con la palabra "ATLAS" debajo, igual que en la landing (pedido: "pero agrega la palabra Atlas junto o debajo del logo p broder no solo el icono"). El nombre está en `nav.brandName`; la imagen lleva `alt=""` porque el nombre ya se lee al lado. `mix-blend-multiply` para que el fondo blanco de la imagen no se note sobre el fondo de la barra.
- Decisión: cambio provisional, a pedido ("de momento"). El título de la pestaña, la barra de arriba en celular y el login siguen con "Kiara".
- Verificación: `pnpm lint` 0 avisos y `pnpm build` correcto. No se revisó en navegador.

## 2026-12-10 (America/Lima) Textos más simples

- Tarea: §8.
- Hecho: Inicio ya no muestra "Jornada de 15:00 a 02:00". "Saldo" y "Saldo pendiente" pasan a "Falta cobrar" en `shared/i18n/es` (pantallas y avisos de error). Nuevas reglas GEN-11 (textos de la app con palabras del día a día) y GEN-12 (respuestas simples, sin códigos internos), FE-14, y las mismas en `prompt-1-backend-api-sdd.md`, `prompt-2-frontend-fsd-docs.md` y los tres `AGENTS.md`.
- Decisión: los `prompt-*.md` se editaron a pedido del usuario; antes decían "No se editan" y ahora "Se editan solo cuando el usuario lo pide". La columna "Saldo" del Excel queda igual, porque es la palabra del contador.
- Verificación: `tsc -b` y `oxlint` sin errores. No se revisó en navegador.

## 2026-12-10 (America/Lima) Front completo: Inicio, Alquileres, Usuarios y reporte

- Tarea: §7.3; PEN-12, la parte front de PEN-13, PEN-14 y PEN-15, y lo que faltaba de PEN-08 (guarda por rol y "Sin acceso"). SPEC-13 a SPEC-16.
- Hecho: componentes de shadcn `dialog`, `checkbox`, `switch`, `table`, `textarea` y `native-select` con su CLI (usan `radix-ui`, ya instalado: sin dependencias nuevas). `shared`: `withQuery` y `download` en el cliente, `lib/dates.ts` (Lima), `lib/money.ts` (céntimos), textos nuevos, `form-field`, `page-state` y `reason-dialog`. Entidades `reservation`, `customer` y `user`. Features `reservation-form`, `reservation-cancel`, `payments`, `report-download` y `user-manage`. Páginas `home`, `reservations`, `reservation-new`, `reservation-detail`, `reservation-edit`, `users`, `user-new` y `user-edit`. Menú con Alquileres y Usuarios (este solo para S y A).
- API: nuevo `GET /api/users/{id}` para la pantalla de editar (contrato y SPEC-02 actualizados, prueba nueva; 98 pruebas). Inicio vuelve a entregar los bloques libres sueltos, como pide SPEC-13.
- Decisión: campo de fecha nativo y `NativeSelect` en lugar de una librería de calendario; tope de 12 horas en la lista de horas de fin; `useWatch` en lugar de `watch` por el aviso del React Compiler. Detalles en SPEC-14.
- Verificación: `pnpm lint` 0 avisos; `pnpm build` correcto (sigue el aviso de tamaño B-20); búsquedas de importaciones de FSD y de colores vacías. Vite compila cada página nueva y los endpoints de lectura responden por el proxy con la cuenta de administradora. No se probó en navegador ni se escribieron datos en la base local.
- Pendiente: §7.4 revisión en navegador (celular y laptop); PEN-05 Railway; PEN-16 pruebas del front.

## 2026-12-10 (America/Lima) API completa: clientes, reservas, pagos, Inicio, usuarios y Excel

- Tarea: §7.1, §7.2; PEN-10, PEN-11 y la parte API de PEN-13, PEN-14 y PEN-15 (SPEC-02 a SPEC-08).
- Hecho: `app/core/timezone.py` (hora de Lima y `Now` inyectable), `app/core/schemas.py` (montos, horas, paginación), `unit_of_work` en `app/core/db.py`. Módulos `courts`, `customers`, `reservations` (con `availability.py`), `dashboard`, `users` (gestión) y `reports`. Relaciones ORM en reservas y pagos, sin cambio de esquema.
- Decisión: la ruta confirma la transacción con `unit_of_work` y el servicio no confirma (AR-02 corregida: decía lo contrario). `court_id` opcional (una sola cancha). Nuevo error `PAYMENT_ALREADY_VOIDED`. Detalles en `api.md`, sección "Detalles fijados al implementar".
- Verificación: `uv run pytest` 97 pruebas pasan, incluida la de cuatro reservas simultáneas por el mismo horario (repetida 5 veces). `ruff check`, `ruff format --check` y `alembic check` limpios. Las pruebas usan la fixture `make_user`, que ahora confirma su punto de guardado para que un rollback de una ruta no la borre.
- Pendiente: el front (§7.3).

## 2026-12-10 (America/Lima) Entorno local y usuarios iniciales

- Tarea: §6.1, §6.2.
- Hecho: tras reiniciar la PC se encendió PostgreSQL con `pg_ctl` y se levantaron la API (8000) y el front (5173). Nueva migración de datos `6622c7e7a89b` con dos superadmin y un admin (MD-11, ADR-17); solo lleva hashes argon2, generados con `hash_password` de la app. Prueba `test_initial_users_are_seeded`. Actualizados IN-41, MD-11, ADR-17.
- Decisión: usuarios iniciales por migración, a pedido del usuario, con `ON CONFLICT DO NOTHING` para no chocar con usuarios creados por el comando.
- Verificación: `alembic upgrade head` aplicado en `kiara` y `alembic check` limpio; `uv run pytest` 28 pruebas pasan; `ruff check` y `ruff format` sin errores. Login y `GET /api/auth/me` comprobados con los tres usuarios a través del proxy del front; una contraseña incorrecta da 401. No se probó en navegador.
- Pendiente: §6.3 (contraseñas fuertes antes de abrir al público), §5.4 (prueba en navegador), §4.4 (servicio de Windows); siguiente PEN-10.

## 2026-12-10 (America/Lima) Marco del frontend y login

- Tarea: §5.3, PEN-08, PEN-09, SPEC-11, SPEC-12.
- Hecho: instaladas las librerías de ADR-11 (react-router 8, TanStack Query, react-hook-form, zod 4, @hookform/resolvers, sonner) y los componentes de shadcn `sidebar`, `input`, `label`, `skeleton` (con `sheet`, `separator`, `tooltip`, `use-mobile`). Creados `shared/api` (cliente único y `ApiError`), `shared/i18n`, `shared/config/routes.ts`, `entities/session`, `features/auth`, `widgets/app-shell`, `pages/login`, `pages/home` (solo título), `pages/not-found`, y en `app/` proveedores, router a demanda, guardas, pantallas de carga y error y `ErrorBoundary`.
- Decisión: `sonner` directo, sin el envoltorio de shadcn (B-18). La redirección tras el login la hace el guard de `/login`. Un 401 en cualquier petición deja la sesión en `null` y el guard lleva al login.
- Verificación: `pnpm lint` sin avisos (tras la excepción de B-19); `pnpm build` correcto con aviso de tamaño (B-20); búsquedas de importaciones de FSD vacías; sin colores fuera de `tokens.css`. No se probó en navegador ni se levantaron servidores.
- Pendiente: §5.2 (superadmin) y §5.4 (prueba en navegador); siguiente PEN-10 (clientes, reservas y disponibilidad en la API).

## 2026-12-10 (America/Lima) Autenticación y comando de superadmin

- Tarea: §5, PEN-07, SPEC-01.
- Hecho: `app/core/errors.py` (forma `{code, message, details}`, validación con 400, errores del framework e inesperados), `app/core/security.py` (argon2 y JWT), `app/core/deps.py` (sesión por cookie y `require_roles`), módulo `auth` (login, logout, me), `users/service.py` (`create_superadmin`), `app/cli.py`. En producción se desactivan `/api/docs` y `/api/openapi.json` (BE-08).
- Decisión: logout responde 204 aunque no haya sesión. Si el usuario no existe se verifica contra un hash de referencia para no revelar usuarios por el tiempo de respuesta.
- Verificación: `uv run pytest` 27 pruebas pasan (14 nuevas de autenticación, que cubren CA-01 a CA-06 más usuario en mayúsculas, token manipulado, logout, error 400 con forma fija y cuerpo de formulario rechazado). `ruff check`, `ruff format --check` y `alembic check` sin errores. `python -m app.cli create-superadmin --help` corre. No se creó ningún superadmin real ni se levantó el servidor.
- Pendiente: el usuario crea su superadmin (§5.2); siguiente PEN-08 (marco del frontend) o PEN-10 (reservas en la API).

## 2026-12-10 (America/Lima) Totales del día también para el trabajador

- Tarea: §4.5.
- Hecho: solo documentación. DA-11 precisada: todos los roles ven en Inicio los totales de la jornada actual (cobrado Yape, efectivo, saldo pendiente); nadie ve acumulados de otros días en pantalla (solo en el Excel, para S y A). `totals` deja de ser `null` para el trabajador. Actualizados SPEC-06, SPEC-13, SPEC-14, `api.md`, contexto (RQ-18), diseño y E2E-02.
- Verificación: no aplica; no se tocó código.
- Pendiente: PEN-07 (autenticación y superadmin).

## 2026-12-10 00:50 (America/Lima) Instancia local, esquema inicial y últimas DA

- Tarea: §4, PEN-06.
- Hecho: no había servidor en el puerto 5432 (programas de PostgreSQL 17 instalados, carpeta de datos vacía y sin servicio). Se creó una instancia nueva con `initdb` (usuario `atlas`, UTF8, zona America/Lima) y se encendió con `pg_ctl`; bases `kiara` y `kiara_test`. Modelos de users, courts, customers, reservations y payments; migración inicial con `btree_gist`, restricción de exclusión y cancha inicial (40.00 por hora, jornada 15:00 a 02:00). `api/.env` local creado (no versionado). DA-01, DA-07, DA-12 a DA-15 resueltas; BE-25, SPEC-02 y SPEC-15 cambian para que el administrador cree administradores.
- Decisión: la instancia no quedó como servicio de Windows por falta de permisos de administrador (IN-06, B-33).
- Verificación: `uv run pytest` 14 pruebas pasan (13 de esquema contra `kiara_test`: cruces rechazados con 23P01, contiguas permitidas, anulada libera el horario, cruce de medianoche, otra cancha sin conflicto, checks de anulación, teléfono, pago y usuario). `uv run alembic upgrade head` en `kiara` correcto; `uv run alembic check` sin operaciones pendientes; `ruff check` y `ruff format --check` sin errores. Tablas visibles en `kiara`. No se abrió DBeaver.
- Pendiente: registrar el servicio (§4.4); confirmar §4.5; PEN-07 (autenticación y superadmin).

## 2026-12-10 (America/Lima) Tarifa fija, jornada nocturna y revisión final de la documentación

- Tarea: §3.
- Hecho: solo documentación. ADR-15 (tarifa única `courts.hourly_rate` = 40.00, propuesta en el formulario, siempre editable) reemplaza a ADR-13; ADR-16 (jornada de 15:00 a 02:00 para Inicio y disponibilidad; reservas a cualquier hora). Retirados antes de implementarse: tabla `court_rates` (MD-25 a MD-27), `GET /api/pricing/quote`, `GET /api/courts/{id}/rates` y PEN-18. Nuevas reglas BE-27 (cambiada) y BE-28; MD-20, MD-21 y MD-23. Actualizadas SPEC-03, SPEC-04, SPEC-06, SPEC-08, SPEC-13, SPEC-14 y SPEC-16; RQ-17 y RQ-19. DA-05, DA-08, DA-19 y DA-20 resueltas. Revisión de cobertura del pedido original: todos los puntos tienen RQ y SPEC.
- Decisión: la tarifa ya no es una tabla sino un campo; "madrugada" se toma como 02:00 (ajustable en la base).
- Verificación: búsqueda de referencias retiradas (`court_rates`, `pricing/quote`, `OUTSIDE_BUSINESS_HOURS`) solo en entradas marcadas como retiradas. No se tocó código.
- Pendiente: DA-01, DA-07, DA-12 a DA-15 siguen con su valor por defecto; PEN-05 (Railway) y PEN-06 (modelos y migración).

## 2026-12-10 (America/Lima) Respuestas a DA-02, DA-03, DA-05, DA-08 y DA-11

- Tarea: §2.
- Hecho: solo documentación. ADR-13 (tarifas en tabla `court_rates`, monto sugerido editable) y ADR-14 (reserva por inicio y duración, pasos de 30 minutos, sin horario de atención, puede pasar de medianoche). Nueva SPEC-08 de tarifas. Actualizadas SPEC-03, SPEC-04, SPEC-06, SPEC-07 (columnas elegibles e `include_cancelled`), SPEC-13, SPEC-14, SPEC-16, `api.md`, `_base_de_datos.md`, reglas BE-21 y BE-27, contexto (RQ-04, RQ-13, RQ-14, RQ-17, RQ-18) y roadmap (PEN-18). Nuevas DA-19 y DA-20.
- Decisión: se retira el error `OUTSIDE_BUSINESS_HOURS` y los campos `opens_at`/`closes_at` como horario obligatorio (MD-22). La entrada de reserva usa `duration_minutes` en lugar de `end_time`.
- Verificación: no aplica; no se tocó código.
- Pendiente: confirmar la interpretación de DA-08 (§2.5); detalle de tarifas; DA-19 y DA-20.

## 2026-12-09 23:50 (America/Lima) Documentación y proyectos base

- Tarea: §1, PEN-01 a PEN-04.
- Hecho: stack elegido (ADR-01 a ADR-12); `docs/` y `AGENTS.md` en raíz, `api/` y `front/`. `front/` creado con create-vite 9.4 (React 19, TypeScript 7, Vite 8, oxlint), Tailwind v4 y shadcn/ui (base Radix, preset Nova) con alias hacia `src/shared/`, tokens en `src/app/styles/tokens.css`. `api/` creado con uv (Python 3.13), FastAPI, configuración por entorno, sesión de SQLAlchemy, Alembic inicializado sin migraciones y `GET /api/health`. Dockerfile y `railway.json` en ambos; Caddyfile en `front/`.
- Decisión: monorepo con docs únicos (ADR-01); mismo origen con Caddy y cookie HttpOnly (ADR-07); estado de reserva separado del de pago (ADR-09). Los términos "pendiente, pagó, anular" se reemplazan por los del glosario de `docs/contexto/README.md`.
- Verificación: en `front/`, `corepack pnpm lint` sin avisos y `corepack pnpm build` correcto. En `api/`, `uv run pytest` (1 prueba pasa), `uv run ruff check .` y `uv run ruff format --check .` sin errores. No se construyeron las imágenes Docker (Docker Desktop no estaba corriendo) ni se desplegó en Railway. No se probó Alembic contra una base real (no hay credenciales aún).
- Pendiente: respuestas a las DA; PEN-05 (Railway) cuando haya credenciales; PEN-06 (modelos y migración).
