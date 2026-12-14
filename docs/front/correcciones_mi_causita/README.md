# Correcciones de diseño del front (revisión del 2026-12-13)

Revisión de la app después de los cambios visuales del 2026-12-12 (commit "xdddd ya quedó los detalles visuales"). Las capturas están en `capturas/`. Casi todo es del front. Las partes 6 y 8 también tocan la API.

Forma de trabajo: se hace una parte por vez y solo cuando el usuario da el visto bueno. Cada parte se verifica con `corepack pnpm lint` y `corepack pnpm build`; si toca la API, también con sus pruebas. La revisión en el navegador la hace el usuario.

Estado de este documento: Decidido (decisiones respondidas el 2026-12-13). Hechas: las 8 partes, el 2026-12-13 ("DALE GO" para la 1 y "DALE AVANZA TODO" para el resto). Verificadas con las pruebas de la API, lint y build del front. Falta revisarlas en el navegador.

## Pedido, tal como llegó

Mensaje del 2026-12-13, con las cinco capturas:

> Quitar opción mostrar información de pago (q nunca se vea esa opción, nunca mostrar pago)
> Mostrar nombre de cliente siempre, quitar opcional de mostra cliente , añaña
>
> Revisar login, ojito
>
> Kitar el mostrar
> Kitar iconos dejar colores de
> El crud de alquileres en pagos, quita ese icono y resaltado de las palabras, en estado tmbn, solo deja las palabras de colores
> En detalle igual, para historial de pagos y en resumen de pago , kita lo q es en especial ese realtado de todas las vistas q encuentres, deja las palabras con otro color sí pero no resaltado puto
> Ya ahora en registro y crud de alquileres guapo
>
> Ok en la vista de crud de alquileres, hay 2 titulos alquieleres, pendejo de mrd, esta alquileres en el layout arriba de filtros, y alquileres en navbar, quita lo del navbar, regresa el layout y sidebar , al estilo de sshadcn porque veo q tiene otra animación, hay un iucono a la do de kiara, "k" c omo si se tratara de una imagen de perfil, QUITALO, NO GESTIONAMOS PERFILES NI IMÁGENES
> , EL Powered byATLAS COLOCALO EN UN Footer en el layout
> ADEMAS EL PROYECTO NECEISTA REGRESAR AL LAYOUT DE SHADCn , porque LOS ESPACIOS ESTAN MUY EXAGERADOS Y SEPARADOS, HAY 2 ALQUILERES NO JODAS, BORRA UNO , creo q se debe borrar el del navbar, opina y sigue reglas ux ui, y patrones de diseño, inclínate mas por shadcn, manten los colores azules q son de l logo de la empresa clietne
> En los filtros, falta opción, creo revisa si están bien las dimensiones, falta agregar filtro , ver todo para administrador y superadmin, "trabajdor solo lo del dia"
> En http://localhost:5173/reservations/new?date=2026-12-13 en una nueva reserva, al ingresar adelanto, si ingreso 0 no me deja, pero sino ingreso nada , si ta kgao p webon, haz q si se pueda ingresar 0, pero nunca negativos gracias

Y luego: "haz un plan de correcciones de diseño porque todo es front, crea una carpeta correcciones mi_causita q sera para el front ahi guarda las fotos, y loq identificas y lo q te mando ahí".

## Respuesta a las decisiones, tal como llegó (2026-12-13)

> quitalos p, si dices q si, los avisos amarillos permanezcan en amarillos, pero no resaltado, solo cambia colores de letras, al ocultar elsidebar q use la misma animacion de shad, tu ve la mejor, opcion, lo del dia q ve el trabajador, solo lo q ve las 24 horas, de un dia, no nos compliquemos xq no es un requerimiento funcional del cliente, xq solo trabaja solo de momento, el detalle de otro dia lo q me digas bacan, y los horarios, el cliente kaira, trabaja hasta las 4 am , quita elige otra hora en el desplegable, QUITA LAS RESTRICCIONES DE 3P A 2 AM, siempre es posible trabajar, en cualquier hora Y ADEMAS Q SE PUEDA INGRESAR MEDIANTE TEXTO EN VEZ DE UN DESPLEGABLE, ELIGE TU P SI NOS QUEDAMOS EN DESPLEGABLE O TEXTO LIBRE PARA INGRESAR LA HORA,
>
> puede salir en la madrugada y en la mañana el trabajo
>
> anotalo

Cómo quedó cada decisión:

- 3a: sí, se quitan los cuadritos de color con ícono de los totales de Inicio.
- 3b: los avisos siguen en amarillo, pero solo el color de las letras, sin caja.
- 4a: la barra lateral se esconde del todo al plegarla, con la animación propia de shadcn (elección de Claude, a pedido).
- 6a: "el día" del trabajador son las 24 horas de un día de calendario, de 00:00 a 23:59. No es un pedido del cliente, así que se hace lo más simple.
- 6b: sí, el trabajador puede abrir el detalle de una reserva de otro día. Solo se limita el listado.
- Nuevo: sin horario de 3 pm a 2 am, se trabaja a cualquier hora, también de madrugada y en la mañana; sin "Otra hora", y la hora se escribe. Va en la parte 8.

## Capturas

En las copias se taparon con un rectángulo gris la contraseña del login y los teléfonos de los clientes.

| Archivo | Qué muestra |
| --- | --- |
| `capturas/01-compartir-reserva.png` | Ventana "Compartir reserva" con los interruptores "Mostrar nombre del cliente" y "Mostrar información de pago". El pago tachado en rojo. |
| `capturas/02-login-dos-ojos.png` | Campo de contraseña con dos ojitos: uno del navegador (Edge) y otro de la app. |
| `capturas/03-alquileres-estados.png` | Listado con "Pagado" y "Finalizada" en cajitas de color con ícono. |
| `capturas/04-detalle-estados.png` | Detalle: "Finalizada", "Pagado", "Pago completo", "Efectivo" y "Yape" resaltados. "Alquileres > Detalle" en la barra de arriba. |
| `capturas/05-alquileres-menu-y-espacios.png` | "Alquileres" dos veces, la "K" junto a Kiara, "Powered by ATLAS" dentro de la barra lateral y mucho espacio a los lados. |

## Lo que se identificó

- Compartir: el título y el texto que describe la imagen también cambian según los interruptores. Al quitarlos, hay que dejar fijo el título y sacar el pago del dibujo, no solo ocultarlo.
- Login: el segundo ojito lo pone Edge por su cuenta en todo campo de contraseña. El de la app funciona bien.
- Estados: todos salen de un mismo componente, la "cajita de estado". Lo usan el listado, Inicio, el detalle, el historial de pagos y Usuarios (Activo e Inactivo). "Pago completo" es otra caja verde, aparte.
- Hay más resaltados del mismo estilo: en Inicio, los cuatro totales llevan el ícono en un cuadrito de color.
- Los avisos (horario ocupado, teléfono ya registrado, error del reporte) también usan caja amarilla. Pero son avisos, no estados.
- Barra de arriba: muestra el nombre de la página ("Alquileres", "Alquileres > Detalle"), y la página repite ese título más abajo.
- Barra lateral: se cambió el componente de shadcn. Tiene otro ancho (14.5rem en lugar de 16rem) y se pliega dejando solo íconos, en lugar de esconderse. En celular el menú ahora se abre hasta 1024 px (antes 768 px) y trae botón de cerrar.
- La "K" es un avatar con la inicial del usuario. También aparece en la lista de Usuarios.
- Espacios: el contenido va en una columna centrada de hasta 96rem, con márgenes de 32 px y bloques muy separados. Los controles miden 44 px de alto también en la laptop. El tamaño normal de shadcn, en el estilo que usa el proyecto (Nova), es de 32 px. Los 44 px se piden solo para el celular (regla de toque).
- Filtros: "Desde" arranca en hoy y "Hasta" vacío. Ver todo se logra borrando "Desde" a mano, pero no está a la vista. El trabajador hoy ve todos los días.
- Adelanto: el campo acepta "0", pero la app lo manda como un pago de S/ 0.00 y el servidor lo rechaza. Vacío no manda pago. Los negativos ya se rechazan, porque el monto no admite el signo menos.

## Plan por partes

### Parte 1. Compartir reserva (captura 01). Hecha el 2026-12-13

Resultado: sin interruptores; la imagen y su texto alternativo llevan siempre el nombre y nunca el pago, y el dibujo usa siempre el tamaño de letra grande. Se borraron los textos y los íconos que solo usaba el pago. Verificado con `pnpm lint` y `pnpm build`. No se revisó en el navegador.

- Quitar los dos interruptores.
- La imagen lleva siempre el nombre del cliente y nunca el pago: ni total, ni pagado, ni falta cobrar, ni estado de pago. Se saca del dibujo y del texto alternativo.
- Título fijo para una reserva vigente: "¡Tu cancha está reservada!". Finalizada y anulada siguen con su título.
- Archivos: `features/share-reservation/` (ventana, modelo y dibujo) y `shared/i18n/es/share-reservation.ts`.

### Parte 2. Login, un solo ojito (captura 02). Hecha el 2026-12-13

Resultado: se esconde el ojo que agrega Edge (`::-ms-reveal`); queda el de la app.

- Ocultar el ojito propio del navegador en los campos de contraseña. Queda el de la app.
- Archivo: `app/styles/index.css`.

### Parte 3. Estados como palabras de color, sin ícono ni fondo (capturas 03 y 04). Hecha el 2026-12-13

Resultado: la cajita de estado es solo texto de color; "Pago completo" es texto verde; Usuarios sin íconos ni avatar; Inicio con totales de etiqueta y cifra; avisos en letra amarilla. Se quitaron los fondos de color de los estados (tokens `*-surface`) y se agregó `--warning`.

- La cajita de estado pasa a ser solo texto de color, en negrita suave, sin ícono ni fondo. Eso cambia de una vez el listado, Inicio, el detalle, el historial de pagos (Yape, Efectivo, Anulado) y Usuarios (Activo, Inactivo).
- "Pago completo" en Resumen de pago: texto verde, sin caja ni ícono.
- Se revisa que cada color se lea bien sobre blanco (contraste AA).
- Totales de Inicio (decisión 3a): sin los cuadritos de color con ícono. Quedan como las tarjetas de shadcn: etiqueta y número.
- Avisos (decisión 3b): horario ocupado, teléfono ya registrado y error del reporte siguen en amarillo, pero solo las letras, sin caja.
- Archivos: `shared/ui/status-badge.tsx`, `entities/reservation/ui/`, `pages/reservation-detail/ui/`, `pages/users/ui/users-page.tsx`, `pages/home/ui/home-page.tsx`.

### Parte 4. Marco: barra de arriba, barra lateral y pie (captura 05). Hecha el 2026-12-13

Resultado: barra lateral de shadcn restaurada (16rem, `offcanvas`, celular hasta 768 px), barra de arriba de 48 px solo con el botón de menú (y logo en celular), sin "K" ni componente de avatar, y pie con "Powered by ATLAS".

- Barra de arriba: se quita el nombre de la página y la ruta ("Alquileres > Detalle"). Queda el botón de menú; en celular, también el logo y el nombre. El título grande de cada página se queda, porque está junto a sus botones y filtros, y el detalle ya tiene "Volver". Así no hay dos "Alquileres".
- Barra lateral: se vuelve al componente de shadcn como viene: ancho de 16rem, la misma animación, menú de celular hasta 768 px y sin botón de cerrar extra. Se conservan los textos en español para lectores de pantalla. Quedan el logo de Bimbolera con su nombre, los íconos del menú, el nombre y el rol del usuario, y "Salir".
- Al plegarla en la laptop (decisión 4a), se esconde del todo, como antes, con la animación propia de shadcn.
- Se quita la "K" en la barra lateral y en la lista de Usuarios. Se borra el componente del avatar.
- "Powered by ATLAS" sale de la barra lateral y va a un pie al final del contenido, en todas las pantallas con sesión. En el login se queda debajo de la tarjeta.
- Archivos: `shared/ui/sidebar.tsx`, `shared/lib/hooks/use-mobile.ts`, `widgets/app-shell/ui/`, `shared/ui/initials-avatar.tsx`, `pages/users/ui/users-page.tsx`.

### Parte 5. Espacios y tamaños estilo shadcn (todas las pantallas). Hecha el 2026-12-13

Resultado: contenido a lo ancho con márgenes de 16 y 24 px, 16 px entre bloques, controles de 32 px en laptop y 44 px en celular, títulos en `text-2xl` y rellenos de 16 px.

- Contenido a lo ancho, sin la columna centrada de 96rem. Márgenes de 16 px en celular y 24 px en laptop, y 16 px entre bloques, como los ejemplos de shadcn.
- Barra de arriba de 48 px.
- Controles: 44 px de alto en celular y el tamaño normal de shadcn en la laptop (32 px; la regla de toque solo aplica al celular).
- Títulos de página en el tamaño de shadcn (`text-2xl`). Tarjetas y tabla con los rellenos de shadcn.
- Se mantienen los azules del logo de Bimbolera (tokens actuales).
- Pantallas: Inicio, Alquileres, nueva reserva, editar reserva, detalle, Usuarios, nuevo usuario, editar usuario y las ventanas.

### Parte 6. Filtros de Alquileres. Hecha el 2026-12-13

Resultado: filtros en una fila cuando hay espacio, todos de la misma altura. S y A tienen "Ver todo" (queda marcado y en la URL; escribir una fecha lo quita). El trabajador no ve fechas y la página dice "Reservas de hoy."; la API le devuelve solo hoy aunque pida otra cosa (BE-29, con pruebas). El detalle de otro día se abre para todos.

- Medidas: todos los filtros con la misma altura y alineados. En la laptop van en una fila (Desde, Hasta, Estado, Pago, Buscar); en el celular siguen plegados tras "Filtros".
- Administrador y superadmin: nueva opción "Ver todo", que quita el límite de fechas. Por defecto sigue mostrando desde hoy.
- Trabajador: en el listado solo ve las reservas con la fecha de hoy (día de calendario en Lima, de 00:00 a 23:59; decisión 6a) y no ve los filtros de fecha. Esto es un permiso, así que lo decide la API (regla del proyecto). Hay que cambiar el listado de reservas en la API para el trabajador y agregarle pruebas. El front solo esconde las fechas.
- El detalle de una reserva de otro día sí lo puede abrir, por ejemplo la que acaba de crear para mañana (decisión 6b).
- Archivos: `pages/reservations/ui/`, `shared/i18n/es/reservation.ts`; en la API, `modules/reservations/` y sus pruebas.

### Parte 7. Adelanto en 0 al crear una reserva. Hecha el 2026-12-13

Resultado: con 0 o vacío la reserva se guarda sin pago. Negativos siguen bloqueados por el formato del monto.

- "0", "0.00" o vacío significan sin adelanto: no se manda ningún pago y se guarda sin error.
- Los negativos siguen sin poder guardarse.
- "Registrar pago" en el detalle no cambia: un pago tiene que ser mayor que 0.
- Archivos: `features/reservation-form/` (validación y envío).

### Parte 8. Horarios a cualquier hora y hora escrita (agregada el 2026-12-13). Hecha el 2026-12-13

Resultado: API sin jornada (ADR-18, migración `5b960a25f266`); disponibilidad de 48 bloques más las reservas de las 24 horas siguientes; Inicio con el día de calendario y horarios libres en tramos ("20:00 – 24:00"). Formulario con fecha, hora de inicio y hora de fin escritas, la duración debajo, "termina al día siguiente" cuando toca, la lista "Ya reservado este día" y el aviso de cruce al momento. Las horas que no son en punto o y media se avisan al guardar.

Después (2026-12-13), a pedido del usuario ("las horas deben ser en el otro formato de nomueros de hasta 12", "seria am y pm colocar falta"): las horas se escriben y se muestran en 12 horas, con botones "am" y "pm" al lado de cada campo. El campo de hora del navegador se reemplazó por uno propio, porque mostraba 24 horas según el idioma del equipo.

- Se quita en todo el sistema el horario de 3 pm a 2 am, que hoy marca qué horas propone el formulario y qué muestra Inicio. Se puede reservar a cualquier hora, también de madrugada y en la mañana (la dueña a veces trabaja hasta las 4 am).
- "El día" pasa a ser siempre el día de calendario completo, de 00:00 a 23:59: en Inicio, en las horas libres y en lo que ve el trabajador. Un partido de la 1 am se registra con la fecha del día siguiente. Uno de 11 pm a 1 am queda en la fecha en que empieza, como hoy.
- Hora escrita en lugar de lista (elección de Claude, a pedido del usuario):
  - "Hora de inicio" y "Hora de fin" son campos de hora que se escriben con el teclado. En el celular abren el reloj del teléfono. Desaparece "Otra hora".
  - Por qué texto: la dueña ya sabe la hora que pidió el cliente, y escribirla es más rápido que buscarla en una lista de 48 horas de un día completo.
  - La hora de fin se propone sola, inicio más 1 hora, y se puede cambiar. Si es menor que la de inicio, termina al día siguiente y el formulario lo dice. Al lado se ve la duración, y el monto se recalcula como hoy.
  - Debajo de la fecha se listan los horarios ya ocupados ese día. Si la hora escrita cruza con uno, el aviso sale al momento y no deja guardar; el servidor también lo bloquea.
  - Se mantienen las horas en punto y las medias horas (:00 o :30), que es la regla actual. Si se escribe 16:15, el aviso lo dice.
- Inicio, propuesto: las horas libres se muestran como tramos ("libre de 08:00 a 16:00") en lugar de una por cada media hora, porque en 24 horas serían demasiadas. Se confirma al llegar a esta parte.
- API: se quita el horario de la cancha (sus dos columnas, con una migración nueva). La disponibilidad e Inicio pasan a trabajar por día de calendario. Se actualizan las pruebas, el contrato y las specs, y una ADR nueva reemplaza a ADR-16.
- Archivos: `features/reservation-form/` (campos de hora, opciones y validación), `pages/home/`, `shared/i18n/es/`; en la API, `modules/courts/`, `modules/reservations/availability.py`, `modules/dashboard/`, una migración y sus pruebas.

## Orden propuesto

Primero de la 1 a la 5, en el orden del pedido. Luego la 7, la 8 y la 6: la 6 usa el día de 24 horas que deja lista la 8. La 2 y la 7 son cortas y se pueden adelantar si el usuario quiere.
