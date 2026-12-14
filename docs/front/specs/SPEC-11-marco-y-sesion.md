# SPEC-11 Marco, sesión y guardas

Estado: implementada el 2026-12-10, verificada solo por compilación (`pnpm lint`, `pnpm build`); falta revisarla en navegador. Pendiente dentro de esta spec: la pantalla "Sin acceso" y la guarda por rol llegan con la primera ruta restringida (`/users`, PEN-14). El menú tiene hoy solo "Inicio"; cada pantalla agrega su entrada en `widgets/app-shell/config/nav-items.ts`. La barra superior en móvil muestra el nombre de la app, no el título de cada página.
Relacionadas: RQ-01, RQ-02, RQ-16, PEN-08, PEN-19, ADR-07, ADR-11.
Cambiada el 2026-12-13 (PEN-19 parte 4): barra lateral de shadcn sin cambios de forma, sin título en la barra de arriba, sin avatar y con "Powered by ATLAS" en el pie.
Slices: `app/`, `widgets/app-shell`, `entities/session`, `features/auth` (logout), `shared/api`.

## Objetivo

Toda pantalla con sesión comparte un marco con navegación según el rol, y las rutas quedan protegidas.

## Ruta y acceso

Todas salvo `/login`. Sin sesión: `/login?next=...`. Rol sin permiso: pantalla "Sin acceso".

## Contrato con la API

- `GET /api/auth/me` al arrancar (clave `['me']`). 401 lleva a login.
- `POST /api/auth/logout` desde el menú de usuario; limpia la caché y va a `/login`.

## Estados

- Arrancando: pantalla en blanco con `Skeleton` del marco, sin parpadeo de login.
- Error de red al arrancar: pantalla de error con reintentar.
- 403, 404 y error inesperado: pantallas del sistema (`docs/front/arquitectura/rutas.md`).

## Escritorio y móvil

- Escritorio (`md:` y más): barra lateral de shadcn (`offcanvas`, 16rem) con el logo y el nombre del negocio arriba, Inicio, Alquileres y, para S y A, Usuarios; nombre y rol del usuario abajo con "Salir", sin avatar. Se oculta y se vuelve a mostrar con la animación de shadcn, con el botón de menú de la barra superior (o Ctrl+B). Al recargar vuelve a mostrarse.
- La barra superior solo lleva el botón de menú (y en móvil el logo y el nombre del negocio). El título de cada pantalla va una sola vez, en la propia pantalla; la pestaña del navegador sí lo lleva.
- Pie de página en todas las pantallas con sesión: "Powered by ATLAS", centrado.
- Móvil (menos de 768 px): el mismo botón de menú (44 px) abre un `Sheet` con lo mismo.

## Textos

`shared/i18n/es/nav.ts`, `shared/i18n/es/system.ts`, `shared/i18n/es/errors.ts`.

## Criterios de aceptación

- CA-01 Sin sesión, cualquier ruta privada redirige a `/login?next=<ruta>`.
- CA-02 El trabajador no ve "Usuarios" en el menú y al abrir `/users` ve "Sin acceso".
- CA-03 Un 401 en cualquier petición lleva a login conservando `next`.
- CA-04 A 360 px el menú abre en `Sheet`, el botón mide al menos 44 px y la página no se desplaza en horizontal.
- CA-05 El menú se recorre con teclado y el foco se ve.
