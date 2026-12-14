# Diseño

## Reglas del usuario (decididas; solo el usuario las cambia)

- UI-01 Diseño sobrio: un solo color de acento (el azul del logo del cliente) sobre blancos y grises. Los estados van como palabra de color, sin ícono ni fondo ("Pagado" en verde, "Pendiente" en rojo, etc.); los avisos, en texto amarillo sin recuadro (pedido del 2026-12-13, PEN-19).
- UI-02 Pocos íconos, solo donde aclaran algo. Un botón con texto no necesita ícono. En la columna de acciones de las tablas: ícono de Lucide con tooltip y `aria-label`.
- UI-03 Regreso con flecha, tooltip y nombre accesible; no botones "Volver" repetidos.
- UI-04 Superficies planas: sin tarjetas dentro de tarjetas ni bordes dobles.
- UI-05 Tablas simples: línea fina por fila, encabezado con fondo suave, sin cajas extra; usan el ancho disponible. Columnas del mismo ancho (`table-fixed`; solo "Acciones" más angosta) y títulos y datos centrados en su columna, en todas las vistas (pedido del 2026-12-13; el centrado viene por defecto en `shared/ui/table.tsx`).
- UI-06 Una acción principal visible por paso; las secundarias con borde y texto neutro.
- UI-07 Sin textos de ayuda obvios dentro de los campos, sin adornos que parezcan "hechos por IA" y sin botones ni funciones que no se pidieron.

## Criterios en cada vista

Consistencia (mismos componentes para lo mismo), jerarquía (un título, lo importante del rol primero), simplicidad, respuesta al usuario (carga, guardado, éxito y error visibles), diseño adaptable y accesibilidad.

## Prioridad por rol

- Administrador: al entrar, las reservas de hoy con su estado de pago y los totales del día (cobrado por Yape, en efectivo y saldo pendiente). Luego Alquileres y el botón de reporte.
- Trabajador: su herramienta principal es el CRUD de Alquileres, para hacer seguimiento y cobrar; al entrar ve las reservas de hoy, los totales solo del día actual y los horarios libres. Nada acumulado de otros días, sin reporte y sin usuarios (DA-01, DA-11).
- Superadmin: igual que el administrador, más la gestión de administradores.

## Particular de este negocio

- La hora es lo primero en cada fila de reserva: se lee de un vistazo. Siempre en 12 horas con "am" y "pm" (pedido del 2026-12-13).
- Estado de pago en texto ("Pendiente", "Adelanto", "Pagado") con saldo al lado cuando no es cero.
- Registrar una reserva desde el celular debe poder hacerse en menos de un minuto: fecha, hora escrita (se propone 1 hora), cliente (buscar o nuevo), monto ya propuesto (40 soles por hora, editable) y, opcional, adelanto. Nada de la duración ni del monto es fijo: se ajusta en el mismo formulario.
