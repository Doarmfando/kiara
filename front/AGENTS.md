# AGENTS.md: kiara (frontend)

Interfaz web para registrar alquileres de una cancha de grass: Inicio del día, Alquileres (reservas y pagos), Gestión de usuarios y reporte Excel. Para administrador, trabajador y superadmin, en celular y laptop.

Estado al 2026-12-13: todas las pantallas de las specs (Inicio, Alquileres con formulario, detalle y pagos, Usuarios, reporte Excel), guarda por rol y "Sin acceso" (PEN-08, PEN-09, PEN-12 a PEN-15), y las correcciones de diseño de PEN-19 (barra lateral de shadcn, estados como palabras de color, horas escritas, "Ver todo"). Lint y build sin errores. Sin revisar en navegador.

## Al empezar

1. `../docs/README.md`, `../docs/bitacora/README.md` y `../docs/roadmap/tareas-en-curso.md` (anota cada pedido nuevo con su frase exacta).
2. Lo específico de la tarea: spec en `../docs/front/specs/`, reglas en `../docs/front/reglas/REGLAS.md`, contrato en `../docs/api/arquitectura/api.md`.
3. Abre los archivos afectados antes de editar.

Si el usuario pregunta qué sigue: responde con `../docs/roadmap/README.md` en orden de prioridad. No inventes pendientes; uno nuevo se agrega allí con su ID antes de trabajarlo.

## Reglas clave (fuente: `../docs/front/reglas/REGLAS.md`)

- Capas de FSD: app, pages, widgets, features, entities, shared. Solo se importa hacia abajo; entre slices solo por `index.ts`. Páginas primero.
- Un solo cliente HTTP: `src/shared/api/client.ts`.
- Colores solo en `src/app/styles/tokens.css`.
- Textos visibles solo en `src/shared/i18n/es/`.
- Móvil primero (`../docs/front/diseno/responsive.md`).
- Fechas y horas siempre en America/Lima.
- El frontend no decide permisos: oculta, pero decide el backend.

## Stack y dónde está cada cosa

- React 19, TypeScript 7, Vite 8, pnpm 12 (por corepack), Tailwind CSS 4, shadcn/ui (Radix, preset Nova), oxlint. Versiones en `../docs/front/tecnologias/README.md`.
- `src/main.tsx`: arranque. `src/app/App.tsx`: raíz. `src/app/styles/`: `index.css` y `tokens.css`.
- `src/app/providers/`: QueryClient (un 401 deja la sesión en `null`), tooltips y avisos. `src/app/router/`: rutas a demanda, guardas `RequireSession` y `RedirectIfSession`, pantallas de carga y error.
- `src/shared/api/`: `api`, `ApiError`, `errorMessage`. `src/shared/i18n/`: textos (`t`). `src/shared/config/routes.ts`: rutas.
- `src/entities/session`, `src/features/auth`, `src/widgets/app-shell`, `src/pages/{login,home,not-found}`.
- `src/shared/ui/`: componentes de shadcn. `src/shared/lib/utils.ts`: `cn`.
- `components.json`: alias de shadcn hacia `shared/`.
- `vite.config.ts`: alias `@/` y proxy de `/api` a la API local.
- `Dockerfile`, `Caddyfile`, `railway.json`: despliegue (`../docs/despliegue/README.md`).

## Verificación

Desde `front/`:

- `corepack pnpm lint`
- `corepack pnpm build` (incluye `tsc -b`)
- Búsquedas de importaciones de `../docs/front/arquitectura/README.md`.

## Forma de trabajo

- Respuestas cortas, simples y sin jerga; sin códigos internos ni nombres de archivos salvo que el usuario los pida (GEN-12). Textos de pantalla con palabras del día a día (FE-14).
- No levantar servidores ni demos sin pedido.
- No crear ramas sin preguntar; commit y push solo cuando el usuario lo pida.
- Ninguna dependencia nueva sin preguntar y sin ADR.
- No mover ni renombrar archivos sin pedido.
- Sin emojis.

## Al terminar

Verificación, spec, PEN, tarea marcada y bitácora; B-xx, P-xx o ADR si aplica. Si algo no se verificó, decirlo.
