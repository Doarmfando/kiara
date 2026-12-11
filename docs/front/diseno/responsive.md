# Diseño adaptable

Móvil primero, decidido (ADR-06).

- La clase sin prefijo es para el celular; `md:` y `lg:` agregan escritorio. `max-md:` solo como excepción justificada.
- Breakpoints de Tailwind sin cambios: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 y `2xl` 1536 px. El marco cambia de móvil a escritorio en `md`, igual que `use-mobile` de shadcn.
- Anchos de prueba: 360, 390, 768, 1024, 1280 y 1440 px.

## Patrones

- Marco: en escritorio, barra lateral que se oculta y se muestra con el botón de menú de la barra superior; en móvil, panel (`Sheet`) que abre ese mismo botón. Componente `Sidebar` de shadcn.
- Tablas: en móvil, lista de tarjetas planas para reservas (hora, cliente, estado de pago) y desplazamiento horizontal dentro de su contenedor para usuarios. La página nunca se desplaza en horizontal.
- Formularios: una columna en móvil, campos al ancho completo; dos columnas solo desde `md:` y con campos cortos (hora inicio y hora fin).
- Acciones: en móvil se apilan y la principal queda visible sin desplazar; en escritorio van en fila.
- Diálogos: `Dialog` en escritorio y en móvil para confirmaciones cortas (anular, reporte). Crear y editar van en vistas con URL propia (ADR-11; sin `vaul`).
- Columna lateral de detalle: a la derecha en escritorio (pagos); debajo del contenido en móvil.
- Widgets que viven en anchos distintos usan consultas de contenedor (`@container`, `@md:`).

## Reglas

- RS-01 Objetivos táctiles de 44 x 44 px como mínimo en móvil, botones de ícono incluidos.
- RS-02 Nada depende del hover: lo que muestra un tooltip también tiene `aria-label` y se puede usar al tocar.
- RS-03 Alto de pantalla con `min-h-dvh`, nunca `h-screen`. Las barras fijas respetan `env(safe-area-inset-*)` (`viewport-fit=cover` ya está en `index.html`).
- RS-04 Campos con texto de 16 px o más en móvil.
- RS-05 Hijos de flex o grid con texto largo o tablas llevan `min-w-0`; el texto largo usa `truncate` o `break-words`.
- RS-06 Imágenes con `max-w-full` y tamaño reservado.
- RS-07 `useIsMobile` solo cuando cambia la estructura (por ejemplo, `Sheet` en vez de barra fija); los cambios de estilo van con clases.
- RS-08 Sin anchos fijos en px en contenedores de página; `max-w-*` para limitar la lectura.
