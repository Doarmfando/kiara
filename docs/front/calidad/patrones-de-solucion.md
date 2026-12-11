# Patrones de solución del frontend

## Método SDD

Entiende (spec y código real), especifica (CA-xx, incluidos móvil y teclado), ubica la capa de FSD, haz el cambio más pequeño, verifica y registra. Si el usuario contradice el método, gana el usuario y se anota en la bitácora.

## Definición de terminado

- `corepack pnpm lint` y `corepack pnpm build` sin errores.
- Búsquedas de reglas de `docs/front/arquitectura/README.md` vacías.
- Ningún archivo propio de más de 200 líneas.
- Revisión a 360 y 1280 px y con teclado cuando el usuario lo autorice; si no se hizo, queda como pendiente en la bitácora.
- Spec, PEN, tarea y bitácora al día.

## Recetas

- P-01 Agregar una página: slice en `pages/`, ruta a demanda en `app/router/`, constante en `shared/config/routes.ts`, textos en `shared/i18n/es/`.
- P-02 Agregar una feature: solo cuando la acción se repite en dos páginas; expone su `index.ts`.
- P-03 Agregar una entidad: tipos, peticiones de lectura y componentes de presentación; expone su `index.ts`.
- P-04 Agregar un componente de shadcn: `corepack pnpm dlx shadcn@latest add <nombre>` desde `front/` (con pnpm en el PATH, B-13); queda en `src/shared/ui/`; se anota en `docs/front/diseno/componentes.md`.
- P-05 Recolorear el tema: cambiar `brand-*` en `tokens.css`, revisar el contraste en claro y oscuro, buscar colores sueltos (`rg "#[0-9a-fA-F]{3,6}|rgb\(|oklch\(" src --glob '!src/app/styles/tokens.css'`).
- P-06 Hacer adaptable una vista: aplicar `docs/front/diseno/responsive.md`, revisar los anchos de prueba y RS-01 a RS-08.
- P-07 Consumir un endpoint nuevo: contrato en la spec y en `docs/api/arquitectura/api.md`, tipo en la entidad, petición con el cliente de `shared/api/`, mensajes por `code`.
- P-08 Cambiar un texto visible: en `shared/i18n/es/`, nunca dentro del componente.

## Recorridos

- E2E-01 Sesión y permisos: login, `next`, logout, trabajador sin Usuarios ni reporte.
- E2E-02 Pantalla principal de cada rol: Inicio con los totales de hoy; trabajador sin Usuarios ni reporte.
- E2E-03 Reserva completa en móvil: horario libre, cliente nuevo, adelanto, pago del saldo.
- E2E-04 Choque de horario: dos sesiones reservan la misma hora; la segunda ve el aviso.
- E2E-05 Móvil y teclado en todas las pantallas.

Se anota en la bitácora qué se vio en navegador y qué solo por compilación.

## Autoaprendizaje

Una trampa que puede repetirse se agrega como B-xx; una tarea resuelta por segunda vez se vuelve receta P-xx.
