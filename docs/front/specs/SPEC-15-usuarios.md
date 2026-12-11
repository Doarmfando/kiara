# SPEC-15 Gestión de usuarios

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-02, RQ-12, PEN-14, SPEC-02, DA-01, DA-14.
Slices: `pages/users`, `pages/user-new`, `pages/user-edit`, `entities/user`.

## Objetivo

El administrador crea y administra las cuentas de los trabajadores; el superadmin, todas.

## Ruta y acceso

`/users`, `/users/new`, `/users/:id/edit`. S y A. El trabajador ve "Sin acceso" (DA-01).

## Contrato con la API

- `GET /api/users` (filtros `q`, `is_active`, `page` en la URL), `POST /api/users`, `PATCH /api/users/{id}`, `POST /api/users/{id}/password`.
- Errores: `USERNAME_TAKEN` en el campo usuario; `CANNOT_CHANGE_SELF`; `FORBIDDEN`.

## Contenido

- Lista: nombre, usuario, rol en texto ("Administrador", "Trabajador"; "Superadmin" solo para S), estado ("Activo" o "Inactivo"), acción editar (ícono con tooltip y `aria-label`).
- Crear: nombre, usuario, rol ("Administrador" o "Trabajador"; "Superadmin" solo lo ve S, DA-14), contraseña.
- Editar: nombre, rol, activo (interruptor), y sección "Cambiar contraseña". En la propia cuenta, rol y activo no se muestran.

## Estados

Carga, vacío ("Aún no hay trabajadores"), error, guardando, sin permiso.

## Escritorio y móvil

Tabla en escritorio; en móvil, desplazamiento horizontal dentro del contenedor de la tabla. Formularios en una columna.

## Textos

`shared/i18n/es/user.ts`.

## Criterios de aceptación

- CA-01 El administrador puede elegir "Administrador" o "Trabajador" al crear; nunca ve "Superadmin".
- CA-02 Desactivar a un usuario lo muestra "Inactivo" y su sesión deja de funcionar (SPEC-01 CA-04).
- CA-03 El trabajador no ve el menú y en la ruta ve "Sin acceso".
- CA-04 A 360 px la página no se desplaza en horizontal (solo la tabla) y los controles miden al menos 44 px.
- CA-05 Se recorre con teclado y el foco se ve.
