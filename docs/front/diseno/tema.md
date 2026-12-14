# Tema

- TM-01 shadcn/ui es la base visual (ADR-05): base Radix, preset Nova (`"style": "radix-nova"` en `front/components.json`), componentes copiados en `src/shared/ui/` y estilizados con Tailwind CSS v4, sin `tailwind.config.js`. Existente.
- TM-02 `src/app/styles/index.css` es la entrada: importa Tailwind, `tw-animate-css`, `shadcn/tailwind.css`, la fuente Geist y `tokens.css`; declara la variante `dark` y la capa base. No lleva clases propias. Existente.
- TM-03 `src/app/styles/tokens.css` es el único archivo con colores, en tres partes (existente):
  1. Paleta: `gray-*`, `brand-50` a `brand-900`, `red-*` y transparencias, en oklch. Única parte con valores de color. `brand-*` hoy es neutro (DA-09).
  2. Papeles de shadcn en `:root` y `.dark` (`--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--border`, `--input`, `--ring`, `--destructive`, `--sidebar-*`, `--chart-*`), cada uno apuntando a la paleta.
  3. Puente `@theme inline` que vuelve cada papel una utilidad (`bg-primary`, `text-muted-foreground`), más radios y fuente.
- TM-04 Componentes y páginas usan solo papeles. Nunca hex, `rgb()` u `oklch()` sueltos ni la paleta por defecto de Tailwind (`bg-zinc-500`).
- TM-05 Recolorear (P-05): se cambia solo `brand-*` y, si hace falta, qué tono usa cada papel. Se comprueba el contraste AA (4,5:1 texto normal; 3:1 texto grande y bordes de controles) en claro y oscuro. Ningún componente cambia.
- TM-06 Modo oscuro: clase `.dark` en `<html>` con `@custom-variant dark (&:is(.dark *));` (existente). Sin botón por ahora (DA-10); cuando exista, sin preferencia guardada se usa la del sistema.
- TM-07 Radio (`--radius`) y fuente (`--font-sans`, Geist Variable de `@fontsource-variable/geist`) también son tokens. Existente.
- TM-08 Estados y avisos (2026-12-13, PEN-19): cada estado tiene solo su color de letra (`--paid-ink`, `--partial-ink`, `--pending-ink`, `--reserved-ink`, `--finished-ink`, `--cancelled-ink`, `--yape-ink`, `--cash-ink`) y los avisos usan `--warning`. Se retiraron los fondos `*-surface`. `--ticket-cancelled` es el fondo del sello de anulada en la imagen para compartir.
