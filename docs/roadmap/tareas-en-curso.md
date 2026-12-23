# Tareas en curso

Leyenda: `[ ]` pendiente, `[~]` en curso, `[x]` hecho y verificado, `[?]` duda abierta.

Cada pedido nuevo se anota primero en "Pedidos, tal como llegaron", con fecha y frase exacta; luego se vuelve tarea con número de sección (§n) y, si es una mejora, PEN. Los descartados se tachan con su motivo, no se borran.

## Pedidos, tal como llegaron

- 2026-12-09: "leee todo y generame docs y creame los proyectos de api y frontend, sin codificar mas cosas , ten en cuenta q lo desplegaremos en railway". Acompañado de la descripción del negocio, las cuatro vistas, los roles, los requisitos funcionales y el pedido de elegir el stack más rápido y sencillo (resumidos en `docs/contexto/README.md`).

- 2026-12-10: respuestas a las DA, tal como llegaron:
  - "02, por defecto siempre q entre un cliente al momento de registrar muestra la pantalla , detalle o modal, q va a durar una hora, hora de inicio y entrada, no hay nada administrativo ni fijo porque pueden ser 2 horas 30 minutos y mas,"
  - "03, mmm si te refieres a defecto podria ser pero puede ser 1 hora creo,"
  - "05, mmmmm hay una tarifa por hor el tiempo, luego te comento, pero no debe ser fijo, el sistema solo lo recomienda al momento de registrar el alquiler del cliente,"
  - "08 las columnas , debe dar la opcion al momento de exportar, pero por defecto debe estar en no mostrar"
  - "11 si el trabajador o usuario debe ver principalmente el crud, para q tenga un seguimiento pero no podra descargar en excel ni crear usuarios , pero no cuanto van ganando perfecto"

- 2026-12-10, segunda respuesta, tal como llegó: "son 40 soles por hora, recuerda q solo son recomendaciones, osea lo puede editar libre siempre ,a hora si, 1 el 08 se supone q al abrir el boton de descargar el excel, te pregunta q fechas y ahi debe preguntarte si quiere los anulados , a eso me refiero por defecto a q no los quiere, 2 el detalle de tarifa nunca cambia, es 40 soles por hora y generalmente alquila por hora, pero deja q kiara ingrese lo q sea, solo ponlo en el formulario para ahorrar tiempo 3 por defecto desde las 3 pm hasta la madrugada, generalmente no trabaja en las mañanas, pero igual ten en cuenta q debe poder ser libre 4. las tarifas la dueña nos lo dicem, no gestionaremos eso, ella lo ingresara cada vez q registre algo, en el formulario por ejemplo se mostraria de frente 40 pero ella lo puede editar (xq una hora es 40 soles="
- 2026-12-10: "todo ok cierto? deja listo la docu", junto con el pedido original pegado de nuevo para revisar.

- 2026-12-10, tercera respuesta, tal como llegó: "01, solo al crud, y al inicio lo necesario para estar enterado, no debe ver exportar excel ni ver ganancias totales, solo del dia, 07 si, 12 claro 13 si obligatorio, q anote siempre eso 14 tambnien admins pero no superadminst 15 claro sin limites crea las bds te paso mis credenciales crea una instancia q se llame asi y q funcione correctamente en dbeaver contrasena q sea [omitida]" (con captura de DBeaver: localhost, 5432, usuario atlas). Luego: "no lo he creado falta crear".

- 2026-12-10: "continua bro".

- 2026-12-10: "reinicie la pc, levanta local". Luego pidió crear dos superadmin y un admin con contraseñas dadas en el chat (no se copian aquí) y: "dejalos como migraciones".

- 2026-12-11: "quiero que ejecutes este repositorio local".

- 2026-12-14: "ayudame a desplegar todo en railway tanto front como back". Luego: "ojo antes de desplegar , hagamos algo con los usuarios ok?", y pidió cambiar, en migraciones y en la base, la contraseña de la cuenta kiara por una que dio en el chat, armada con un dato personal de la dueña (no se copian aquí ni la contraseña ni el dato).

- 2026-12-22: "broder falta el crud de clientes empieza" (primero escribió "usuarios" y lo corrigió a "clientes").
- 2026-12-22: "ok levantalo para yo pdoer verlo".
- 2026-12-22, con captura de la barra de filtros de Alquileres: "quita esto Puedes escribirlo con espacios: 999 000 001. no seas pndejo agrega el mismo componente para filtros q hay en alquileres para clientes asegurate q funcione todo".

## §13 Pantalla de clientes (2026-12-22)

Pedido: "broder falta el crud de clientes empieza". Es el PEN-20. Clientes ya se creaban y buscaban desde el formulario de alquiler, pero no había pantalla propia ni forma de borrar.

- [x] §13.1 API: ver un cliente (`GET /api/customers/{id}`) y borrarlo (`DELETE /api/customers/{id}`). Borrar solo superadmin y administrador, y solo si el cliente no tiene alquileres, ni anulados (BE-30). Supuesto propio, sin confirmar con el usuario: el trabajador no borra. 107 pruebas pasan (con la base local en el puerto 5433 por B-38) y ruff limpio.
- [~] §13.3 Levantado en local para que el usuario lo vea: "ok levantalo para yo pdoer verlo". Base en 5433, API en 8000 y front en 5173. Falta su revisión en el navegador.
- [x] §13.4 Quitada la ayuda "Puedes escribirlo con espacios" del teléfono. Clientes usa la misma barra de filtros que Alquileres (componente compartido `shared/ui/filter-bar.tsx`, con "Limpiar filtros" y vacío filtrado). Verificado con lint, build y un recorrido automático en Edge sin ventana (16 pasos, sin errores de consola).
- [x] §13.2 Front: "Clientes" en el menú para los tres roles; listado con búsqueda, nuevo, editar y borrar (SPEC-17). Verificado por lint y build; sin navegador.

## §12 Contraseña de kiara y despliegue en Railway (2026-12-14)

- [x] §12.1 Contraseña nueva de `kiara` con la migración `68b35bc27edb` (solo el hash), aplicada en `kiara` y comprobada; prueba `test_admin_no_longer_has_seed_password`. El usuario sigue siendo `kiara`.
- [x] §12.2 Despliegue en Railway: base, API y front (PEN-05). Pedido para subir: "comitea y pushea, ademas revisa los logs de railway antes de hacer o suponer un arreglo". Comprobado por el dominio del front: la página, `/api/health` y el login de `kiara`. Sin revisión en navegador.

## §11 Correcciones de diseño del front (2026-12-13)

Pedido, tal como llegó (resumen; el texto completo y las capturas están en `docs/front/correcciones_mi_causita/`): "hola bro buenas noches, han pasado unos 3 dias, mi causa hizo esas mejoras q hemos pulleado, ahora corrige segun las imagenes, leelas y revisa los detallessolo por esta vez, haz un plan de correcciones de diseño porque todo es front, crea una carpeta correcciones mi_causita q sera para el front ahi guarda las fotos, y loq identificas y lo q te mando ahí ya bro? haz tu plan y una vez q estas listo comencemos me avisas para comenzar cada parte ok guapo?". Es el PEN-19.

- [x] §11.0 Plan y capturas en `docs/front/correcciones_mi_causita/`. Contraseña y teléfonos tapados en las capturas.
- [x] §11.1 Compartir reserva: sin interruptores, siempre con nombre, nunca con pago. Verificado por lint y build; sin navegador.
- [x] §11.2 Login: un solo ojito (se esconde el ojo propio de Edge).
- [x] §11.3 Estados como palabras de color, sin ícono ni fondo, también en Usuarios e Inicio; avisos en letra amarilla sin recuadro (decisiones 3a y 3b).
- [x] §11.4 Marco: barra de arriba sin título repetido, barra lateral de shadcn, sin "K", "Powered by ATLAS" en el pie (decisión 4a).
- [x] §11.5 Espacios y tamaños estilo shadcn (controles de 32 px en laptop y 44 px en celular, separaciones de 16 px).
- [x] §11.6 Filtros: medidas, "Ver todo" para S y A, trabajador solo lo del día (de 00:00 a 23:59) con cambio en la API (BE-29); el detalle de otros días sí lo abre.
- [x] §11.7 Adelanto en 0 permitido (no registra pago), nunca negativo.
- [x] §11.8 Horarios a cualquier hora (sin el horario de 3 pm a 2 am, también madrugada y mañana), sin "Otra hora" y con la hora escrita. Toca la API. Pedidos: "QUITA LAS RESTRICCIONES DE 3P A 2 AM, siempre es posible trabajar, en cualquier hora Y ADEMAS Q SE PUEDA INGRESAR MEDIANTE TEXTO EN VEZ DE UN DESPLEGABLE", "puede salir en la madrugada y en la mañana el trabajo", "anotalo".

Verificación de §11.2 a §11.8: 102 pruebas de la API, ruff, migración `5b960a25f266` aplicada en `kiara`, lint y build del front. Sin revisión en navegador.

Pedidos para ejecutar: "DALE GO" (parte 1) y "DALE AVANZA TODO" (partes 2 a 8).

- [x] §11.10 Buscador de Alquileres de ancho fijo y estados de Inicio en columnas alineadas. Pedidos, tal como llegaron: "esa barra de busqueda de cliente no rompe diseñO? y revisa esa otra cosa a ver si rompe diseño", "y ese falta cobrar? no lo sigue rompiendo?", "esta peor el filtro mira", "pero el espacio entre columnas ... no deben estar separadas dinamicamente ? equitativamente?", "ahora en alquileres" y "las cabeceras de las columnas no estan centradas respecto a sus columnas" / "en ninguna de las vistas" (con capturas). Verificado por lint y build; sin navegador.
- [x] §11.9 Horas en 12 horas con "am" y "pm", al escribir y al mostrar. Pedidos, tal como llegaron: "las horas deben ser en el otro formato de nomueros de hasta 12" (con captura del formulario) y "seria am y pm colocar falta". Verificado por lint y build; sin navegador.

Decisiones respondidas el 2026-12-13 (texto completo en el plan): quitar los íconos de los totales de Inicio; avisos amarillos solo con letras de color; barra lateral que se esconde del todo con la animación de shadcn; el día del trabajador son 24 horas; el detalle de otros días sí se abre.

## §10 Ejecución local (2026-12-11)

- [x] PostgreSQL, la API y el frontend quedaron en ejecución. Se comprobó la conexión a la base y la respuesta de la aplicación por HTTP.

## §9 Repositorio en GitHub y logo (2026-12-10)

Pedidos, tal como llegaron: "subelo a ese repo, has gitignore los prompts md" (repo `Doarmfando/kiara`), y luego "intenta de nuevo pero antes agrega el logo de atlas en el sidabar EN VEZ DEL NOMBRE KIARA, de momento ok?".

- [x] §9.1 `prompt-*.md` fuera del repo (`.gitignore`); primer commit local.
- [x] §9.2 Logo de Atlas en la barra lateral en lugar del nombre "Kiara" (por ahora), con la palabra "ATLAS" debajo ("pero agrega la palabra Atlas junto o debajo del logo p broder no solo el icono"). La barra de arriba en celular y el login siguen diciendo "Kiara".
- [x] §9.3 Subido a GitHub, rama `main` (el primer intento falló por permisos; el segundo pasó).
- [x] §9.4 Botón de menú también en escritorio para ocultar y mostrar la barra lateral. Pedido: "comitea y pushea entonces pero antes, a ese sidebar en la vista de computadora falta la amborgueza para minimizar el sidebar como el q tiene el modo celuilar".

## §8 Textos simples (2026-12-10)

Pedidos, tal como llegaron: "xq dice Jornada de 15:00 a 02:00? encontre algo asi jajaja", "aya quitalo", "q es Saldo S/ 0.00 ???", "no deberia decir entonces falta?", "no seamos tan tecnicos porfa", "ok, si falto eso en los prompts maestros lo colocas".

- [x] §8.1 Quitada la línea "Jornada de 15:00 a 02:00" de Inicio.
- [x] §8.2 "Saldo" pasa a "Falta cobrar" en pantallas y avisos. El Excel del contador sigue con "Saldo".
- [x] §8.3 Reglas de lenguaje simple en los prompts maestros y en las reglas del proyecto (GEN-11, GEN-12, FE-14).

## §7 Resto del sistema, primero la API y luego el front (2026-12-10)

Pedido, tal como llegó: "ok sigue trabajando todo ejecuta las misgraciones ve por partes primero el api y luego el front".

- [x] §7.1 Migraciones aplicadas en `kiara` (`alembic upgrade head`, `alembic check` limpio).
- [x] §7.2 API: PEN-10 (clientes, canchas, reservas, disponibilidad), PEN-11 (pagos), y la parte API de PEN-13 (Inicio), PEN-14 (usuarios) y PEN-15 (Excel). 97 pruebas.
- [x] §7.3 Front: PEN-12 (Alquileres), PEN-13 (Inicio), PEN-14 (usuarios, guarda por rol y "Sin acceso"), PEN-15 (descarga del Excel). Verificado por lint, build y proxy; sin navegador.
- [ ] §7.4 Revisar todo en el navegador, en celular y laptop (§5.4).

## §6 Entorno local y usuarios iniciales (2026-12-10)

- [x] §6.1 Levantar local tras reiniciar: PostgreSQL, API en 8000 y front en 5173; `/api/health` responde directo y por el proxy del front.
- [x] §6.2 Usuarios iniciales como migración `6622c7e7a89b` (MD-11, ADR-17), aplicada en `kiara`; login comprobado con los tres.
- [ ] §6.3 Cambiar esas contraseñas por unas fuertes antes de abrir el sistema al público (necesita PEN-14).

## §5 Autenticación (2026-12-10)

- [x] §5.1 PEN-07: login, logout, `me`, cookie, dependencias de rol, errores con forma fija y comando `create-superadmin` (SPEC-01).
- [x] §5.2 Usuarios de los desarrolladores y de la dueña en la base local: resuelto por la migración de §6.2.
- [x] §5.3 PEN-08 y PEN-09: marco, guardas, login y logout en el front (SPEC-11, SPEC-12), verificados por compilación.
- [ ] §5.4 Probar el login en el navegador (API en 8000 y front en 5173) cuando el usuario lo autorice.

## §4 Decisiones restantes e instancia local (2026-12-10)

- [x] §4.1 DA-01, DA-07, DA-12, DA-13, DA-14 (administrador crea administradores, no superadmins) y DA-15 resueltas en docs.
- [x] §4.2 Instancia PostgreSQL local `kiara` creada y encendida; bases `kiara` y `kiara_test` (IN-05).
- [x] §4.3 PEN-06: modelos, migración inicial aplicada en `kiara`, pruebas de esquema.
- [ ] §4.4 Registrar la instancia como servicio de Windows (necesita terminal de administrador, IN-06).
- [x] §4.5 Respuesta del 2026-12-10, tal como llegó: "si lo del dia nomas actual no todo". El trabajador ve los totales del día actual, nunca acumulados (DA-11; SPEC-06, SPEC-13).

## §3 Tarifa fija y jornada (2026-12-10)

- [x] §3.1 Tarifa 40 soles por hora, propuesta en el formulario y siempre editable; sin gestión de tarifas (ADR-15, SPEC-08, SPEC-14). Retirados `court_rates`, cotización y PEN-18.
- [x] §3.2 Jornada por defecto de 15:00 a 02:00 para las vistas del día, reservas libres a cualquier hora (ADR-16, SPEC-04, SPEC-06, SPEC-13, SPEC-14).
- [x] §3.3 DA-08 confirmada: al descargar se preguntan fechas y si incluir anuladas, por defecto no (SPEC-16).
- [x] §3.4 Revisión de la documentación contra el pedido original.

## §2 Respuestas a decisiones abiertas (2026-12-10)

- [x] §2.1 DA-02 y DA-03: duración propuesta 1 hora, libre en pasos de 30 minutos, sin horario fijo (ADR-14; SPEC-04, SPEC-14).
- [x] §2.2 DA-05 (parcial): monto sugerido por tarifa, editable (ADR-13; SPEC-08, SPEC-14). Falta el detalle de tarifas.
- [x] §2.3 DA-08: columnas a elegir al exportar; anuladas ocultas por defecto (SPEC-07, SPEC-16).
- [x] §2.4 DA-11: trabajador centrado en el CRUD, sin totales, sin Excel ni usuarios (SPEC-06, SPEC-13, SPEC-14).
- [x] §2.5 Confirmada la interpretación de DA-08 (ver §3.3).
- [x] §2.6 Respondidas DA-05, DA-19 y DA-20 (ver §3).

## §1 Documentación y proyectos base (2026-12-09)

- [x] §1.1 Elegir stack (ADR-01 a ADR-12).
- [x] §1.2 Generar `docs/` y los `AGENTS.md`.
- [x] §1.3 Crear `front/` (PEN-01, PEN-02, PEN-03).
- [x] §1.4 Crear `api/` (PEN-04).
- [x] §1.5 Dejar listo el despliegue en Railway: Dockerfile y `railway.json` en cada servicio, Caddyfile en `front/`. El despliegue real es PEN-05.
- [?] §1.6 Respuestas a DA-01 a DA-18 (`docs/decisiones/README.md`).
