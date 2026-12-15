# ADR

Un ADR no se reescribe para ocultar un cambio: se marca como reemplazado por uno nuevo que lo cita.

## ADR-01 Monorepo con `api/`, `front/` y `docs/`

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: un equipo pequeño mantiene backend y frontend; el contrato de la API debe tener una sola fuente.
Decisión: un repositorio con `api/` y `front/`, y una sola carpeta `docs/`. En Railway cada carpeta es un servicio con su "Root Directory".
Alternativas: dos repositorios (duplica docs y desincroniza el contrato).
Consecuencias: un commit puede tocar ambos lados; cada servicio de Railway vigila solo su carpeta.
Cuándo revisarla: si otro equipo toma uno de los dos lados.

## ADR-02 Backend con FastAPI, SQLAlchemy 2, Alembic y uv

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: se pidió lo más rápido y sencillo entre FastAPI, Django, NestJS y Laravel, para 1 a 4 usuarios.
Decisión: Python 3.13, FastAPI con esquemas Pydantic v2, SQLAlchemy 2 en modo síncrono, Alembic para migraciones, psycopg 3, uv como gestor.
Alternativas: Django con DRF (más piezas: serializers, admin y auth que no se usarán; contrato tipado menos directo); NestJS (más código repetitivo); Laravel (otro lenguaje para el equipo).
Consecuencias: contrato OpenAPI automático en `/api/docs`; la autenticación y los roles se escriben a mano (son pocos). Modo síncrono: más simple, suficiente para esta carga.
Cuándo revisarla: si se necesita un panel de administración genérico o la carga crece mucho.

## ADR-03 Frontend con React, TypeScript, Vite y pnpm

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: aplicación privada tras inicio de sesión; sin SEO ni render en servidor.
Decisión: SPA con React 19, TypeScript estricto, Vite y pnpm. Lint con oxlint (lo trae la plantilla de Vite).
Alternativas: Next.js (servidor de Node y SSR innecesarios; más costo y complejidad en Railway).
Consecuencias: el build es estático y lo sirve Caddy (ADR-07).
Cuándo revisarla: si se necesitan páginas públicas indexables.

## ADR-04 Feature-Sliced Design en el frontend

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: ordenar el código por responsabilidad desde el inicio.
Decisión: capas app, pages, widgets, features, entities y shared, con "páginas primero" (`docs/front/arquitectura/README.md`).
Alternativas: carpetas por tipo de archivo (se desordena al crecer).
Consecuencias: reglas de importación que se verifican con búsquedas.
Cuándo revisarla: si las reglas estorban más de lo que ordenan.

## ADR-05 Tailwind CSS v4 y shadcn/ui, colores solo por tokens

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: interfaz sobria, rápida de construir y fácil de recolorear.
Decisión: shadcn/ui (base Radix, preset Nova) en `src/shared/ui/`, colores únicamente en `src/app/styles/tokens.css`.
Alternativas: MUI o Ant Design (más pesados, más difíciles de volver sobrios).
Consecuencias: los componentes se copian al proyecto y se agregan con el CLI (P-04).
Cuándo revisarla: no se prevé.

## ADR-06 Diseño adaptable, móvil primero

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: el uso diario será desde el celular.
Decisión: clases sin prefijo para celular; `md:` y `lg:` para escritorio (`docs/front/diseno/responsive.md`).
Alternativas: escritorio primero (peor experiencia en celular).
Consecuencias: cada spec de pantalla describe móvil y escritorio.
Cuándo revisarla: no se prevé.

## ADR-07 Mismo origen: Caddy sirve el front y reenvía `/api` por la red privada

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: los dominios `*.up.railway.app` son de terceros entre sí; una cookie de sesión entre dos subdominios distintos la bloquea Safari en iPhone. Guardar el token en `localStorage` lo expone a XSS.
Decisión: el servicio `front` es un contenedor Caddy que sirve el build y reenvía `/api/*` a `api` por la red privada de Railway. Solo `front` tiene dominio público. La sesión es una cookie `HttpOnly`, `Secure`, `SameSite=Lax` con un JWT firmado. En desarrollo, el proxy de Vite hace lo mismo.
Alternativas: CORS con cookie `SameSite=None` (falla en Safari); token Bearer en `localStorage` (XSS); un solo servicio que sirve ambos (acopla despliegues).
Consecuencias: sin CORS ni CSRF extra; la API no queda expuesta a internet. `API_INTERNAL_URL` debe apuntar a la API.
Cuándo revisarla: si se agrega una app móvil nativa u otro cliente externo.

## ADR-08 Cruces de horario impedidos por la base de datos

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: dos personas pueden reservar la misma hora casi al mismo tiempo; una validación solo en código deja una ventana de carrera.
Decisión: restricción de exclusión de PostgreSQL con `btree_gist` sobre `(court_id, tstzrange(starts_at, ends_at, '[)'))` para reservas activas. El servicio además consulta antes para dar un mensaje claro; el conflicto de la base se traduce a 409 `SLOT_TAKEN`.
Alternativas: solo validación en código; bloqueo de tabla.
Consecuencias: las pruebas deben correr contra PostgreSQL, no SQLite (B-26).
Cuándo revisarla: no se prevé.

## ADR-09 Estado de reserva separado del estado de pago; pagos en su propia tabla

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: el pedido mezcla "pendiente, pagó, anular". Además es común un adelanto por Yape y el saldo en efectivo.
Decisión: `reservations.status` (activa o anulada) y tabla `payments` (monto, método, fecha). El estado de pago se calcula: pendiente, adelanto o pagado. Términos en `docs/contexto/README.md`.
Alternativas: un solo campo de estado y un solo método por reserva (no permite adelantos ni cuadra con el contador).
Consecuencias: el listado calcula la suma de pagos con una subconsulta; volumen pequeño, sin problema.
Cuándo revisarla: si DA-06 dice que nunca hay adelantos (se puede simplificar a un pago por reserva).

## ADR-10 Excel generado en el backend con openpyxl

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: el reporte debe respetar permisos y tener formato exacto para el contador.
Decisión: `GET /api/reports/reservations.xlsx` arma el archivo con openpyxl, sin estilos.
Alternativas: generarlo en el navegador (el permiso dependería del front y se descargarían todos los datos).
Consecuencias: una dependencia de Python más; el front solo descarga.
Cuándo revisarla: no se prevé.

## ADR-11 Librerías del frontend para router, datos, formularios y textos

- Estado: aceptada (sin instalar; se instalan en el PEN que las usa)
- Fecha: 2026-12-09

Contexto: el usuario pidió elegir las tecnologías más rápidas y sencillas.
Decisión: React Router (modo declarativo), TanStack Query para el estado del servidor, react-hook-form con zod para formularios, sonner para avisos. Textos en archivos propios `shared/i18n/es/` sin librería. En móvil, crear y editar en vistas con URL propia en lugar de `Drawer` (no se instala `vaul`).
Alternativas: SWR (menos control de invalidación); Formik (más pesado); i18next (innecesario con un solo idioma).
Consecuencias: cuatro dependencias nuevas cuando se implementen PEN-08 y PEN-12.
Cuándo revisarla: si alguna deja de mantenerse.

## ADR-12 Despliegue en Railway con Dockerfile por servicio

- Estado: aceptada
- Fecha: 2026-12-09

Contexto: se desplegará en Railway.
Decisión: tres servicios en un proyecto: PostgreSQL, `api` (Root Directory `/api`) y `front` (Root Directory `/front`). Cada uno con su `Dockerfile` y `railway.json`. Las migraciones corren en `preDeployCommand`.
Alternativas: Railpack automático (menos control sobre uv, Caddy y el puerto IPv6).
Consecuencias: builds reproducibles; detalle en `docs/despliegue/README.md`.
Cuándo revisarla: si Railway cambia su modelo de red privada.

## ADR-13 Tarifas en tabla propia; el monto sugerido no es obligatorio

- Estado: reemplazada por ADR-15
- Fecha: 2026-12-10

Contexto: hay una tarifa por hora (DA-05), pero el monto no es fijo: el sistema solo lo recomienda. Aún no se sabe si la tarifa cambia por franja horaria.
Decisión: tabla `court_rates` (cancha, desde, hasta, precio por hora). Una tarifa única es una fila que cubre todo el día; franjas de día y noche son varias filas. La API calcula un monto sugerido (`GET /api/pricing/quote`) y el usuario lo acepta o lo cambia; se guarda en `reservations.price` lo que el usuario confirme.
Alternativas: un campo `hourly_rate` en `courts` (obliga a migrar si aparecen franjas); sin sugerencia (más trabajo al registrar).
Consecuencias: cambiar la tarifa no altera reservas ya registradas.
Cuándo revisarla: cuando el usuario detalle las tarifas (DA-05).

## ADR-14 Reservas por hora de inicio y duración, sin horario de atención obligatorio

- Estado: aceptada
- Fecha: 2026-12-10

Contexto: no hay nada fijo: una reserva puede durar 30 minutos, 2 horas 30 o más (DA-02, DA-03), y puede pasar de medianoche.
Decisión: la API recibe `date`, `start_time` y `duration_minutes` (múltiplo de 30, mínimo 30; el formulario propone 60). La hora de fin se calcula, lo que resuelve el paso de medianoche sin ambigüedad. No se valida contra un horario de atención; `courts.day_view_start` y `day_view_end` solo definen qué bloques libres se muestran (DA-19).
Alternativas: `end_time` en la entrada (ambiguo al pasar de medianoche); horario de atención obligatorio (el usuario no lo quiere).
Consecuencias: el error `OUTSIDE_BUSINESS_HOURS` se retira. El front muestra hora de fin y la traduce a duración.
Cuándo revisarla: si el negocio fija un horario.

## ADR-15 Tarifa única en la cancha; el formulario propone el monto

- Estado: aceptada
- Fecha: 2026-12-10

Contexto: la tarifa es fija, 40 soles por hora, y no cambia por franja. Nadie la gestionará desde el sistema: si cambia, la dueña avisa a los desarrolladores. El monto es solo una sugerencia; la dueña escribe lo que quiera en cada registro (DA-05, DA-20).
Decisión: campo `courts.hourly_rate numeric(10,2)` con 40.00. `GET /api/courts` lo entrega y el formulario calcula y propone `hourly_rate × minutos / 60` (40 por 1 hora, 60 por 1 h 30). El backend guarda el `price` que llegue, sin compararlo con la tarifa. Cambiar la tarifa es una migración de datos.
Alternativas: tabla `court_rates` con franjas (ADR-13; sobra con una tarifa fija); endpoint de cotización (una llamada extra para una multiplicación).
Consecuencias: se retiran `court_rates`, `GET /api/pricing/quote` y `GET /api/courts/{id}/rates` antes de implementarse. El cálculo del front usa céntimos enteros para no arrastrar decimales.
Cuándo revisarla: si aparecen tarifas distintas por horario o por día.

## ADR-16 Jornada de la tarde a la madrugada para las vistas del día

- Estado: reemplazada por ADR-18 el 2026-12-13
- Fecha: 2026-12-10

Contexto: el negocio trabaja por defecto desde las 15:00 hasta la madrugada, rara vez en la mañana, pero debe poder reservarse a cualquier hora (DA-19). Si "hoy" fuera el día de calendario, a la 01:00 Inicio mostraría un día vacío y escondería la noche en curso.
Decisión: la jornada de una fecha D va de `day_view_start` (15:00) de D a `day_view_end` (02:00) de D+1. Inicio muestra la jornada en curso: antes de `day_view_end` (de 00:00 a 01:59) sigue siendo la jornada del día anterior. La disponibilidad de una fecha muestra los bloques de su jornada; reservar fuera de ella se permite con "Otra hora". Las reservas, filtros y el Excel siguen usando la fecha de calendario de inicio de cada reserva.
Alternativas: día de calendario (Inicio vacío de madrugada); horario obligatorio (el usuario quiere libertad).
Consecuencias: una reserva a la 01:00 del 11 aparece en la jornada del 10 en Inicio, pero con fecha 11 en listados y Excel.
Cuándo revisarla: si el contador pide agrupar por jornada.

## ADR-17 Usuarios iniciales en una migración de datos, solo con hash

- Estado: aceptada
- Fecha: 2026-12-10

Contexto: el usuario pidió que los dos superadmin de los desarrolladores y la cuenta de la dueña (rol `admin`) queden como migración, para que existan en cualquier base nueva, incluida la de Railway, sin pasos manuales.
Decisión: la migración `6622c7e7a89b` inserta los tres usuarios con `ON CONFLICT (username) DO NOTHING`. En el código solo va el hash argon2, nunca la contraseña en texto. El comando `create-superadmin` sigue sirviendo para agregar otros.
Alternativas: crearlos a mano con el comando (pasos manuales en cada base); leer las contraseñas de variables de entorno (más variables que cuidar en Railway).
Consecuencias: el hash queda en el repositorio. Con contraseñas cortas o comunes un hash se puede adivinar, así que, antes de abrir el sistema al público, esas contraseñas se cambian por unas fuertes. Para eso falta una forma de cambiar la contraseña (PEN-14). Cambiar la migración ya aplicada no actualiza bases existentes: se hace en una migración nueva. Así se hizo el 2026-12-14 con la cuenta `kiara` (migración `68b35bc27edb`); la contraseña nueva sigue un patrón fácil de adivinar para quien conoce a la dueña, así que conviene que ella la cambie desde Usuarios. Las de los dos superadmin siguen siendo las cortas del seed.
Cuándo revisarla: si el repositorio se vuelve público o entra otro desarrollador.

## ADR-18 Día de 24 horas, sin jornada, y horas escritas a mano

- Estado: aceptada
- Fecha: 2026-12-13

Contexto: la dueña trabaja hasta las 4 de la mañana y a veces de mañana. El usuario pidió quitar el horario de 3 pm a 2 am ("siempre es posible trabajar, en cualquier hora"), quitar "Otra hora" de la lista y escribir la hora en lugar de elegirla. También pidió que el trabajador vea solo las 24 horas de un día ("no nos compliquemos").
Decisión: toda vista del día usa el día de calendario de Lima, de 00:00 a 00:00 del día siguiente (`day_bounds`). Se retiran `courts.day_view_start` y `courts.day_view_end` (migración `5b960a25f266`). La disponibilidad entrega los 48 bloques del día y las reservas que tocan ese día o las 24 horas siguientes, para revisar cruces pasada la medianoche. Inicio cuenta las reservas que empiezan hoy y entrega los horarios libres como tramos seguidos. El formulario tiene dos campos de hora que se escriben (inicio y fin); la duración es la diferencia, y si el fin es menor que el inicio termina al día siguiente. La API sigue recibiendo `start_time` y `duration_minutes` (ADR-14).
Alternativas: mantener la jornada con otra hora de fin (sigue habiendo un horario que el usuario no quiere); lista de horas en pasos de 30 minutos (el usuario prefirió escribir).
Consecuencias: a la 01:00 Inicio muestra el día nuevo; la noche anterior se consulta en Alquileres. Una reserva que empieza a las 01:00 se registra con la fecha de ese día. El paso de 30 minutos lo sigue revisando la API (`INVALID_TIME_RANGE`).
Cuándo revisarla: si la dueña necesita ver la noche anterior en Inicio.
