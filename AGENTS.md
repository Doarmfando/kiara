# AGENTS.md: kiara (raíz del monorepo)

Sistema web para registrar alquileres de una cancha de grass: clientes, horarios sin cruces, pagos (Yape o efectivo) y reporte Excel para el contador. Lo usan el administrador (dueña del negocio), hasta dos trabajadores y los desarrolladores (superadmin), desde laptop y celular.

Estado al 2026-12-13: API completa con 103 pruebas (clientes, reservas sin cruces, pagos, Inicio, usuarios, Excel) y front con todas las pantallas de las specs, verificado por lint y build (sin navegador). Correcciones de diseño del 2026-12-13 hechas (PEN-19): día de 24 horas sin jornada (ADR-18) y horas escritas a mano. Base local `kiara` con migraciones aplicadas. Desplegado en Railway el 2026-12-14 (PEN-05): front, API y base en línea; detalle en `docs/despliegue/README.md`. Pantalla de Clientes el 2026-12-22 (PEN-20): ver, crear, editar y borrar; la API llega a 107 pruebas. Detalle en `docs/bitacora/README.md`.

## Mapa

- `api/`: backend FastAPI. Su guía: `api/AGENTS.md`.
- `front/`: frontend React. Su guía: `front/AGENTS.md`.
- `docs/`: documentación única de ambos. Empezar por `docs/README.md`.
- `prompt-*.md`: plantillas de origen de esta documentación. Se editan solo cuando el usuario lo pide.

## Al empezar cada sesión

1. `docs/README.md`, `docs/bitacora/README.md` y `docs/roadmap/tareas-en-curso.md`.
2. El `AGENTS.md` de la carpeta donde vas a trabajar.
3. Si el usuario pregunta qué sigue: responder con `docs/roadmap/README.md` (PEN-xx) en orden de prioridad. No inventar pendientes.

## Reglas para todo el repo

- Secretos solo en `api/.env` (local) o en variables de Railway. Nunca en código, docs, commits ni chat.
- Sin datos reales de personas o del negocio en docs, pruebas o fixtures: datos sintéticos.
- Toda regla de negocio y todo permiso se decide en el backend.
- Código, rutas y nombres en inglés; docs, conversación y textos visibles en español. Sin emojis.
- Ninguna dependencia nueva sin preguntar y sin ADR (`docs/decisiones/ADR.md`).
- No levantar servidores ni demos sin pedido; no crear ramas sin preguntar; commit y push solo cuando el usuario lo pida, nunca con `.env`.
- Respuestas cortas, simples y sin jerga; sin códigos internos (PEN, DA, ADR, SPEC) ni nombres de archivos salvo que el usuario los pida (GEN-12). Si algo no se verificó, decirlo.
- Textos de la app con palabras del día a día, no técnicas (GEN-11).
