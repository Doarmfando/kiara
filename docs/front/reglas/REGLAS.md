# Reglas del frontend

Una regla se cambia aquí antes que en el código. Generales (GEN) en `docs/reglas/REGLAS.md`.

## FSD

- FSD-01 Una capa solo importa de capas inferiores: app, pages, widgets, features, entities, shared.
- FSD-02 Dos slices de la misma capa no se importan entre sí. La excepción entre entidades (notación `@x`) necesita ADR.
- FSD-03 Desde fuera de una slice solo se importa su `index.ts`. En `shared/ui` se importa por componente (`@/shared/ui/button`).
- FSD-04 Páginas primero; sin slices vacías.
- FSD-05 Alias `@/` hacia `src/`; sin rutas relativas que salgan de la slice (`../../`).

## Código

- FE-01 TypeScript estricto (`strict`, `noUncheckedIndexedAccess`), sin `any` ni `as` para callar errores. Archivos de 200 líneas como máximo, salvo los de shadcn.
- FE-02 Solo `shared/api/client.ts` llama a `fetch`.
- FE-03 pnpm, no npm. El lockfile es `pnpm-lock.yaml`. En Windows, `corepack pnpm` (B-12).
- FE-04 El frontend no decide permisos: oculta lo que no corresponde, pero decide el backend.
- FE-05 Componentes de shadcn en `shared/ui/`, en minúscula (`button.tsx`), como los genera su CLI.
- FE-06 Tipos del contrato de la API alineados con el backend y separados por entidad.
- FE-07 Ningún color fuera de `app/styles/tokens.css` (TM).
- FE-08 Ningún texto visible escrito dentro de un componente: todo va en `shared/i18n/es/`.
- FE-09 IDs como llegan de la API; fechas `AAAA-MM-DD` sin `new Date(texto)`; horas siempre con zona America/Lima.
- FE-10 Nada de sesión ni datos del negocio en `localStorage`.
- FE-11 Cada componente propio empieza con un comentario de cabecera que dice qué muestra.
- FE-12 Toda pantalla cubre carga, vacío, error y sin permiso.
- FE-13 Lint con oxlint (`pnpm lint`), sin avisos.
- FE-14 Textos visibles con palabras del día a día, no técnicas ni contables (GEN-11).

## Accesibilidad

- A11Y-01 Cada campo tiene etiqueta; los botones de ícono, `aria-label`.
- A11Y-02 Foco visible y todo usable con teclado.
- A11Y-03 Ningún estado se comunica solo con color; contraste AA en claro y oscuro.
