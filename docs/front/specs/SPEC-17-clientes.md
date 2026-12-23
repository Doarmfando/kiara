# SPEC-17 Clientes

Estado: implementada el 2026-12-22; verificada con `pnpm lint`, `pnpm build` y un recorrido automático en Edge sin ventana (escritorio, 360 px, administrador y trabajador). Falta la revisión del usuario.
Relacionadas: RQ-03, PEN-20, SPEC-03, BE-30, DA-13.
Slices: `pages/customers`, `pages/customer-new`, `pages/customer-edit`, `features/customer-manage`, `entities/customer`.

## Objetivo

Quien atiende la cancha ve la lista de clientes, registra uno nuevo y corrige su nombre, teléfono o notas sin pasar por un alquiler. Superadmin y administrador pueden borrar un cliente registrado por error, siempre que nunca haya tenido alquileres.

## Ruta y acceso

`/customers`, `/customers/new`, `/customers/:id/edit`. S, A y T. El botón "Borrar cliente" solo lo ven S y A; el backend decide igual (BE-30).

## Contrato con la API

- `GET /api/customers` (filtros `q` y `page` en la URL), `GET /api/customers/{id}`, `POST /api/customers`, `PATCH /api/customers/{id}`, `DELETE /api/customers/{id}`.
- Errores: `PHONE_TAKEN` en el campo teléfono; `CUSTOMER_HAS_RESERVATIONS` como aviso al borrar; `FORBIDDEN`; `NOT_FOUND`.

## Contenido

- Lista: nombre, teléfono, notas (cortas, en dos líneas como máximo) y la acción "Editar". Botón "Nuevo cliente".
- Filtros: la misma barra de Alquileres (`shared/ui/filter-bar.tsx`), con el buscador por nombre o teléfono de ancho fijo, búsqueda al salir del campo y "Limpiar filtros" cuando hay búsqueda. Pedido del 2026-12-22.
- Nuevo y editar: nombre, teléfono (9 dígitos; se aceptan espacios o guiones al escribir, sin texto de ayuda) y notas opcionales.
- Borrar: en la pantalla de editar, con un diálogo que pide confirmar y nombra al cliente. Al borrar, vuelve a la lista.
- Editar un cliente refresca también los alquileres, que muestran su nombre y teléfono.

## Estados

Carga, vacío ("No hay clientes para mostrar"), vacío con búsqueda ("No se encontraron clientes", con "Limpiar filtros"), error con reintentar, guardando, borrando.

## Escritorio y móvil

Tabla en escritorio con columnas del mismo ancho y centradas, como Usuarios; en móvil, una lista con nombre, teléfono y notas, y "Editar" a la derecha. Formularios en una columna.

## Textos

`shared/i18n/es/customer.ts` y `nav.customers`.

## Criterios de aceptación

- CA-01 Los tres roles ven "Clientes" en el menú y pueden crear y editar.
- CA-02 Un teléfono ya registrado muestra el aviso en el campo teléfono y no se guarda.
- CA-03 El trabajador no ve "Borrar cliente".
- CA-04 Borrar un cliente con alquileres muestra "Este cliente tiene alquileres registrados: no se puede borrar." y el cliente sigue.
- CA-05 A 360 px la página no se desplaza en horizontal y los controles miden al menos 44 px.
- CA-06 Se recorre con teclado y el foco se ve; al cerrar el diálogo el foco vuelve al botón.
