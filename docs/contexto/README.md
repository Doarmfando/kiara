# Contexto

## Qué es

Sistema web para un negocio de alquiler de cancha de grass sintético en Chimbote, Perú. Hoy los horarios se anotan a mano en un cuaderno; el sistema reemplaza el cuaderno: registra clientes, reservas con fecha y hora sin cruces, pagos y estados, y genera un Excel para el contador.

Escala: un negocio, una cancha (DA-04), un administrador y uno o dos trabajadores. Uso desde laptop y celular. Prioridad: rapidez de uso y de desarrollo, no volumen.

## Roles

- Superadmin: los desarrolladores. Todo, incluido crear administradores. No aparece en las listas que ve el administrador.
- Administrador: la dueña del negocio. Todo lo operativo, gestión de administradores y trabajadores, y reportes. Nunca ve ni crea superadmins.
- Trabajador: coordina horarios y hace seguimiento desde el CRUD de Alquileres. En Inicio ve lo del día actual, incluido lo cobrado hoy; nunca acumulados de otros días. No ve Gestión de usuarios ni el botón de Excel (DA-01).

## Glosario de estados (propuesta de términos)

El pedido original mezclaba "pendiente, pagó, anular" en un solo estado. Se separan en dos, porque anular no es un estado de pago:

- Estado de la reserva: Reservada (`active`) o Anulada (`cancelled`, con motivo). "Finalizada" se muestra cuando la hora de fin ya pasó; se calcula, no se guarda.
- Estado de pago, calculado a partir de los pagos registrados: Pendiente (`pending`, nada pagado), Adelanto (`partial`, pagó una parte) o Pagado (`paid`, pagó el total).
- Método de pago, uno por cada pago registrado: Yape (`yape`) o Efectivo (`cash`). Una reserva puede tener un adelanto por Yape y el saldo en efectivo.

## Requisitos (RQ)

Todos decididos; ninguno implementado.

- RQ-01 Inicio de sesión con usuario y contraseña. Sin sesión no se ve nada.
- RQ-02 Tres roles: superadmin, administrador y trabajador, con los permisos de la sección Roles.
- RQ-03 Registrar clientes con nombre y teléfono (DA-13), buscarlos y reutilizarlos al crear una reserva.
- RQ-04 Registrar reservas con cliente, fecha, hora de inicio, hora de fin, monto y notas. Al registrar se propone 1 hora de duración; inicio y fin se cambian libremente en pasos de 30 minutos (30 min, 2 h 30 o más). No hay horario de atención ni duración fijos, y una reserva puede pasar de medianoche (DA-02, DA-03).
- RQ-05 Registrar pagos de una reserva con monto, método (Yape o efectivo) y fecha y hora. El estado de pago se calcula.
- RQ-06 Anular una reserva con motivo; nunca se borra. Quién puede anular: DA-07.
- RQ-07 Ningún horario se cruza: la base de datos impide dos reservas activas que se solapen en la misma cancha, aunque lleguen al mismo tiempo.
- RQ-08 Horarios dinámicos: al elegir fecha, el sistema muestra solo las horas libres de ese día y advierte si la hora elegida se ocupó mientras se llenaba el formulario.
- RQ-09 Fechas y horas siempre en hora de Perú (America/Lima, UTC-5, sin horario de verano), sin importar la zona del dispositivo.
- RQ-10 Inicio muestra las reservas del día actual de Perú, en orden de hora, con su estado de pago, sin pasos previos.
- RQ-11 Alquileres lista reservas filtradas por rango de fechas, estado y estado de pago; permite crear, ver, editar y anular.
- RQ-12 Gestión de usuarios: el administrador crea, edita, desactiva y cambia la contraseña de trabajadores. No se borran usuarios.
- RQ-13 Reporte Excel: antes de descargar se pregunta el rango (desde, hasta) o "Todo", qué columnas incluir y si incluir anuladas (por defecto no). Solo administrador y superadmin.
- RQ-14 El Excel es plano: una hoja, una fila de encabezado y una fila por reserva, sin colores, bordes, fórmulas ni totales. Solo las columnas elegidas (DA-08).
- RQ-15 Base de datos relacional y normalizada (PostgreSQL), lista para más de una cancha.
- RQ-16 Funciona bien en celular (desde 360 px) y en laptop.
- RQ-17 Al registrar o reprogramar, el formulario propone el monto con la tarifa de 40 soles por hora; es solo una recomendación y siempre se puede editar (DA-05, ADR-15).
- RQ-19 Se trabaja a cualquier hora, hasta las 4 de la mañana y también de mañana. Las vistas del día usan el día de calendario completo, de 00:00 a 00:00 (DA-19, ADR-18; antes había una jornada de 15:00 a 02:00, ADR-16).
- RQ-18 El trabajador usa principalmente el CRUD de alquileres para hacer seguimiento; ve los totales solo del día actual (no acumulados), no descarga Excel ni crea usuarios (DA-01, DA-11).

## Límites

- El frontend muestra y pide; las reglas de negocio y los permisos los decide el backend.
- Fuera de alcance por ahora: pagos en línea, reservas hechas por los clientes, notificaciones, facturación electrónica, varias sedes.
