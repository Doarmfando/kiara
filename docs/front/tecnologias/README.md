# Tecnologías del frontend

Versiones existentes según `front/pnpm-lock.yaml` al 2026-12-09. La fuente es el lockfile.

## Existente

- Node 24 (`engines` en `package.json`), pnpm 12.26.0 por corepack (`packageManager`).
- react 19.3.1, react-dom 19.3.1.
- vite 8.4.2, @vitejs/plugin-react 6.3.1, typescript 7.0.2 (sin `baseUrl`, B-15).
- tailwindcss 4.3.5 con @tailwindcss/vite 4.3.5.
- shadcn 4.24.1 (CLI y `shadcn/tailwind.css`), radix-ui 1.8.4, lucide-react 1.89.0, class-variance-authority 0.7.1, cn 0.5.2 (reemplaza a clsx + tailwind-merge, B-14), tw-animate-css 1.4.0, @fontsource-variable/geist 5.3.1.
- Lint: oxlint 1.97.0 (en lugar de ESLint; lo trae create-vite 9).
- Servidor en producción: imagen `caddy:2-alpine` (`front/Dockerfile`, `front/Caddyfile`).

## Instalado el 2026-12-10 (ADR-11)

- react-router 8.5.3 (modo declarativo: `BrowserRouter`, `Routes`; misma API que la 7).
- @tanstack/react-query 5.108.7.
- react-hook-form 7.93.0, zod 4.6.7, @hookform/resolvers 7.0.12 (`@hookform/resolvers/zod`).
- sonner 2.0.8, usado directo (B-18).

## Propuesto (con su DA)

- Vitest con Testing Library; Playwright para recorridos y anchos (DA-16).
- Steiger con `@feature-sliced/steiger-plugin` (DA-17).

## Criterio para agregar una dependencia

Preguntar al usuario, ADR, que no duplique otra, que esté mantenida y que su tamaño se justifique. Se agrega con `corepack pnpm add <paquete>` y se actualiza esta lista.
