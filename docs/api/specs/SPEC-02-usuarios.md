# SPEC-02 Usuarios y roles

Estado: implementada el 2026-12-10 en la API, verificada con `api/tests/` (sin navegador). Detalles fijados en `api.md`.
Relacionadas: RQ-02, RQ-12, PEN-14, DA-01, DA-14.

## Objetivo

El administrador gestiona a los trabajadores; el superadmin gestiona a todos.

## Reglas

- Roles: `superadmin`, `admin`, `staff` (BE-24, BE-25).
- Superadmin: lista, crea y edita cualquier rol.
- Administrador: lista, crea y edita `admin` y `staff`; nunca ve, crea ni asigna `superadmin` (DA-14); no cambia su propio rol ni se desactiva.
- Trabajador: 403 en todo este módulo (DA-01).
- No hay borrado: se desactiva con `is_active = false`.
- Contraseña de 8 caracteres o más. El usuario: 3 a 30 caracteres, letras, números, punto o guion bajo.

## Contrato

- `GET /api/users?page&page_size&q&is_active`: lista paginada `{id, username, full_name, role, is_active, created_at}`. S, A.
- `POST /api/users`: `{username, full_name, role, password}`. 201 con el usuario. Errores 400, 403 (rol no permitido), 409 `USERNAME_TAKEN`. S, A.
- `GET /api/users/{id}`: el usuario, mismo esquema que la lista. 404 si no existe o no es visible (un administrador pidiendo un superadmin). S, A.
- `PATCH /api/users/{id}`: `{full_name?, role?, is_active?}`. 200. Errores 403, 404, 409 `CANNOT_CHANGE_SELF`. S, A.
- `POST /api/users/{id}/password`: `{password}`. 204. S, A.

## Casos límite

- Administrador pide un superadmin por id: 404.
- Nombre de usuario con mayúsculas que ya existe en minúsculas: 409.

## Criterios de aceptación

- CA-01 Un trabajador recibe 403 en los cuatro endpoints.
- CA-02 El administrador no ve superadmins en la lista y recibe 404 al pedir uno.
- CA-03 El administrador crea un `admin` y un `staff` sin error, y recibe 403 al crear un `superadmin` o al cambiar a alguien a `superadmin`.
- CA-04 El administrador recibe 409 `CANNOT_CHANGE_SELF` al desactivarse o cambiarse el rol.
- CA-05 Un usuario desactivado no puede iniciar sesión (SPEC-01 CA-02).
