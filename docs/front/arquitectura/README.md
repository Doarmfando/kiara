# Arquitectura del frontend: Feature-Sliced Design

Decidido (ADR-04). Existente solo `src/main.tsx`, `src/app/App.tsx`, `src/app/styles/` y `src/shared/{ui,lib}`.

## Capas, de arriba abajo

- AR-10 `app/`: arranque, proveedores (TanStack Query, router), guardas de sesión y rol, estilos globales con los tokens. Sin slices.
- AR-11 `pages/`: una slice por pantalla de ruta. Compone widgets, features y entities.
- AR-12 `widgets/`: bloques grandes usados en varias páginas (marco con barra lateral y barra superior, tabla de reservas con filtros).
- AR-13 `features/`: acciones con valor propio (iniciar sesión, registrar pago, anular reserva, descargar reporte).
- AR-14 `entities/`: conceptos del negocio: `session`, `user`, `customer`, `reservation`, `court`. Tipos, peticiones de lectura y componentes de presentación.
- AR-15 `shared/`: sin dominio. Segmentos `ui` (shadcn/ui y propios), `api` (cliente HTTP y `ApiError`), `lib` (`cn`, fechas de Lima, hooks genéricos), `config` (rutas, constantes) e `i18n` (textos). Sin slices.
- AR-16 `processes/` no se usa (obsoleta en FSD 2.x).

Segmentos dentro de una slice: `ui/`, `model/` (estado, hooks y tipos), `api/` (peticiones), `lib/` y `config/`. Solo los que hagan falta.

## Árbol previsto de `src/`

```text
src/
  main.tsx
  app/
    App.tsx
    providers/          QueryClient, Router
    router/             rutas a demanda y guardas
    styles/             index.css, tokens.css
  pages/
    login/
    home/
    reservations/       listado
    reservation-new/
    reservation-detail/
    reservation-edit/
    users/
    user-new/
    user-edit/
    not-found/
  widgets/
    app-shell/          barra lateral, Sheet en móvil, barra superior
  features/
    auth/               login, logout
    report-download/    diálogo de rango y descarga
  entities/
    session/
    reservation/
    customer/
    user/
  shared/
    api/client.ts
    config/routes.ts
    i18n/es/
    lib/utils.ts, lib/dates.ts, lib/hooks/
    ui/
```

Este árbol es una guía: una slice se crea cuando la necesita su primera pantalla (páginas primero), nunca vacía.

## Dónde va cada cosa

- Cliente HTTP: `shared/api/client.ts`.
- Lecturas: `entities/<x>/api/`. Escrituras de una acción: `features/<x>/api/` (o en la página mientras la use una sola).
- Router y guardas: `app/router/`. Constantes de rutas: `shared/config/routes.ts`.
- Tokens: `app/styles/tokens.css`. Componentes de shadcn: `shared/ui/`. `use-mobile`: `shared/lib/hooks/`.
- Textos: `shared/i18n/es/`.
- Fechas y horas de Lima: `shared/lib/dates.ts`.

## Páginas primero

El código nace en la página que lo usa. Se extrae a widget, feature o entity solo cuando lo necesita una segunda página. Sin slices vacías ni "por si acaso".

## Verificar importaciones

Búsquedas que deben salir vacías, desde `front/`:

- `rg "from '@/(app|pages|widgets|features)/" src/entities`
- `rg "from '@/(app|pages|widgets|features|entities)/" src/shared`
- `rg "from '@/(app|pages|widgets)/" src/features`
- `rg "from '@/(app|pages)/" src/widgets`
- `rg "from '@/[a-z]+/[a-z-]+/(ui|model|api|lib|config)/" src --glob '!src/shared/**'` (importaciones a archivos internos de otra slice; revisar a mano las de la misma slice)

Linter de FSD (Steiger): propuesto, DA-17.
