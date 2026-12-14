# Fallos y trampas del frontend

Previstas salvo que se indique confirmada.

### B-01 `shadcn add` escribe en `src/components/ui` y no en `shared/ui`

Confirmada el 2026-12-09 (el `init` creó `src/components/ui/button.tsx` y `src/lib/utils.ts`).
Causa: alias por defecto de `components.json`.
Solución: alias `components` y `ui` hacia `@/shared/ui`, `utils` hacia `@/shared/lib/utils`, `lib` hacia `@/shared/lib`, `hooks` hacia `@/shared/lib/hooks`, `css` hacia `src/app/styles/index.css`; `paths` `@/*` en `tsconfig.json` y `tsconfig.app.json`, alias en `vite.config.ts`. Existente.

### B-02 Volver a correr `shadcn init` reescribe el CSS y los tokens

Causa: `init` inyecta variables en `index.css`.
Solución: no correrlo de nuevo; los componentes se agregan con `shadcn add`. Si se corre por error, devolver las variables a `tokens.css`.

### B-03 Un bloque de shadcn trae colores o textos fijos y varios archivos

Solución: revisarlo, pasarlo a `widgets/` y sus textos a `shared/i18n/es/`.

### B-04 oxlint marca `react/only-export-components` en archivos de shadcn

Solución: excepción para `src/shared/ui/**` en `.oxlintrc.json` (existente); no se editan los componentes.

### B-05 `h-screen` corta el contenido en el celular por la barra del navegador

Solución: `min-h-dvh`.

### B-06 Una tabla o un texto largo ensancha toda la página en móvil

Solución: `min-w-0` en el hijo flex u `overflow-x-auto` en el contenedor de la tabla.

### B-07 Información que solo aparece en tooltip no existe en pantallas táctiles

Solución: RS-02.

### B-08 iOS hace zoom al enfocar campos con texto menor de 16 px

Solución: RS-04.

### B-09 `new Date('AAAA-MM-DD')` muestra el día anterior en Perú

Causa: se interpreta como UTC y Lima es UTC-5.
Solución: fechas como cadena y utilidades de `shared/lib/dates.ts`.

### B-10 Importación entre slices de la misma capa o a un archivo interno rompe FSD

Solución: lo compartido baja a una capa inferior; búsquedas de `docs/front/arquitectura/README.md`.

### B-11 Las variables `VITE_*` terminan en el código que descarga el navegador

Solución: nunca secretos en `VITE_*`.

### B-12 `pnpm` no se reconoce como comando en Windows

Confirmada el 2026-12-09.
Causa: pnpm viene con corepack pero no está en el PATH (`corepack enable` puede pedir permisos de administrador).
Solución: usar `corepack pnpm <comando>`, o `corepack enable pnpm` en una terminal de administrador.

### B-13 `shadcn init` o `shadcn add` falla con `"pnpm" no se reconoce como un comando interno o externo`

Confirmada el 2026-12-09.
Causa: el CLI de shadcn llama a `pnpm` directamente (B-12).
Solución: `corepack enable pnpm --install-directory <carpeta>` y agregar esa carpeta al PATH de la sesión, o habilitar corepack como administrador.

### B-14 `cn` se importa del paquete `cn`, no de `clsx` y `tailwind-merge`

Confirmada el 2026-12-09.
Causa: shadcn 4.24 usa el paquete `cn` (mantenido por shadcn). `src/shared/lib/utils.ts` lo reexporta.
Solución: no instalar `clsx` ni `tailwind-merge`; importar `cn` de `@/shared/lib/utils` en código propio.

### B-15 TypeScript 7 rechaza `baseUrl`

Causa: `baseUrl` se retiró en TypeScript 7.
Solución: `paths` relativos al `tsconfig` (`"@/*": ["./src/*"]`), sin `baseUrl`. Existente.

### B-16 Las horas salen corridas en un dispositivo con otra zona horaria

Causa: formatear con la zona del dispositivo.
Solución: `timeZone: 'America/Lima'` en todo `Intl.DateTimeFormat` (FE-09).

### B-18 El componente `sonner` de shadcn agrega `next-themes`

Causa: su envoltorio lee el tema con `next-themes`.
Solución: usar `Toaster` del paquete `sonner` directamente (existente). Si llega el modo oscuro (DA-10), pasarle el tema por prop.

### B-19 oxlint avisa `react(set-state-in-effect)` en `use-mobile.ts`

Confirmada el 2026-12-10.
Causa: el hook generado por shadcn llama `setState` dentro de un efecto.
Solución: excepción para ese archivo en `.oxlintrc.json` (existente); no se edita el archivo de shadcn.

### B-20 Vite avisa "Some chunks are larger than 500 kB"

Confirmada el 2026-12-10 (578 kB, 183 kB comprimido).
Causa: el marco (sidebar, Radix) y `features/auth` (zod, react-hook-form) van en el paquete principal porque las guardas los cargan al inicio.
Solución propuesta, no aplicada: cargar `AppShell` y el formulario a demanda, o separar dependencias en `build.rolldownOptions`. Es solo un aviso; el tamaño es aceptable para celular.

### B-21 Vite en desarrollo se queda con una versión a medias de un archivo editado dos veces seguidas

Confirmada el 2026-12-13: "Algo salió mal" al abrir Nueva reserva, con `ReferenceError: formatClockRange is not defined` en el registro de `pnpm dev`. El archivo en disco estaba bien.
Causa: dos ediciones del mismo archivo en el mismo instante (primero el uso, luego la importación). El vigilante de Vite tomó solo la primera y siguió sirviendo esa versión, aun al recargar.
Solución: volver a guardar el archivo (o reiniciar `pnpm dev`) y recargar la página. Para confirmarlo, pedir el módulo a `http://localhost:5173/src/...` y mirar sus importaciones. No pasa en el build.
### B-22 Un grupo `flex` de ancho automático con hijos en porcentaje se parte por dentro

Confirmada el 2026-12-13 en los filtros de Alquileres: Estado y Pago quedaron arriba y el buscador abajo, dentro de un grupo que debía ir en la misma fila que las fechas.
Causa: el grupo era `flex-none` con `basis-auto` (su ancho sale del contenido) y sus hijos usaban `basis-[calc(50%...)]` y `basis-full`; el porcentaje de un contenedor sin ancho definido hace que el navegador lo mida mal y lo parta.
Solución: poner todos los filtros como hijos directos de una sola fila `flex flex-wrap` y esconder en el celular cada uno con su propia clase, sin grupo intermedio.
### B-17 Una ruta del SPA da 404 al recargar en producción

Causa: el servidor busca el archivo de la ruta.
Solución: `try_files {path} /index.html` en `front/Caddyfile` (existente).
