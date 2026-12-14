# Componentes

## Instalados (existente)

- `button` en `src/shared/ui/button.tsx`. Importa `cn` del paquete `cn` (B-14).
- `sidebar`, `sheet`, `separator`, `tooltip`, `skeleton`, `input`, `label` en `src/shared/ui/`; `use-mobile` en `src/shared/lib/hooks/` (los trajo `sidebar`). Usados por `widgets/app-shell` y `features/auth`.
- Avisos: `Toaster` y `toast` directo del paquete `sonner` (en `app/providers/app-providers.tsx`), no el componente `sonner` de shadcn, que exige `next-themes` (B-18).

## Propios (existente)

- `widgets/app-shell`: `AppShell` (marco con `SidebarProvider`, barra superior con el botón de menú en celular y escritorio, contenido y pie con "Powered by ATLAS") y `AppSidebar` (logo, menú por rol, usuario y "Salir"; sin avatar).
- `features/auth`: `LoginForm`, `LogoutButton`.
- `app/router/system-screens.tsx`: `LoadingScreen`, `ErrorScreen`; `pages/not-found`.

## Previstos por pantalla (se agregan con P-04 cuando la pantalla los necesite)

- Marco (SPEC-11): `sidebar`, `sheet`, `separator`, `tooltip`, `skeleton`, `dropdown-menu`.
- Login (SPEC-12): `input`, `label`, `field`.
- Inicio (SPEC-13): `badge` solo si el texto no basta (UI-01), `skeleton`.
- Alquileres (SPEC-14): `table`, `input`, `select`, `popover`, `calendar`, `command` (buscar cliente), `dialog` (anular), `textarea`.
- Usuarios (SPEC-15): `table`, `select`, `switch`.
- Reporte (SPEC-16): `dialog`, `radio-group`, `calendar`, `checkbox`.
- Avisos: `sonner`.

## Cuándo usar cada uno

- Botón o enlace: navegar es enlace (`<Link>` con estilo de botón si hace falta); ejecutar una acción es botón.
- `Dialog` o vista propia: confirmaciones cortas en `Dialog`; crear y editar en vista con URL propia.
- `Table` o lista: `Table` en escritorio; lista de filas planas en móvil para reservas.
- `Tooltip`: solo para botones de ícono, siempre con `aria-label` (RS-02).
- `Skeleton`: carga de listas y de Inicio.

## Personalizaciones

Los archivos de shadcn se dejan como los genera su CLI. Si se personaliza uno, se anota aquí con el motivo. Ninguno por ahora.
