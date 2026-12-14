# Documentación de kiara

Una sola carpeta de docs para `api/` y `front/`. Si la doc contradice al código, manda el código: se corrige la doc y se anota en la bitácora.

## Orden de lectura

1. Este archivo.
2. `bitacora/README.md`: qué se hizo últimamente.
3. `roadmap/tareas-en-curso.md`: pedidos del usuario.
4. `contexto/README.md`: negocio, roles y requisitos.
5. Lo específico de la tarea, en `api/` o `front/`.

## Estados de cada afirmación

- Existente: está en el código; se comprueba abriendo el archivo.
- Decidido: acordado, quizá sin implementar.
- Propuesto: idea; no se ejecuta sin confirmación.

Una carpeta que solo tiene documentación no es una función implementada.

## Prefijos de ID y dónde viven

Un ID no se reutiliza ni se renumera; lo retirado se marca como retirado.

- Compartidos (`docs/`): RQ requisitos, GEN reglas generales, ADR decisiones, DA decisiones abiertas, PEN pendientes, IN instalación y despliegue.
- Backend (`docs/api/`): AR-01 a AR-09, API contrato, BE código, MD modelos, SPEC-01 a SPEC-10, B-21 en adelante, P-21 en adelante.
- Frontend (`docs/front/`): AR-10 en adelante, FSD, FE, UI, TM, RS, A11Y, SPEC-11 en adelante, B-01 a B-20, P-01 a P-20, E2E.
- CA criterios de aceptación: numerados dentro de cada spec.

## Mapa

- `contexto/README.md`: qué es, para quién, glosario de estados, requisitos RQ-xx y límites.
- `reglas/REGLAS.md`: reglas GEN-xx comunes a api y front.
- `decisiones/README.md`: índice de ADR y decisiones abiertas DA-xx (preguntas al usuario).
- `decisiones/ADR.md`: texto completo de cada ADR.
- `roadmap/README.md`: pendientes PEN-xx priorizados.
- `roadmap/tareas-en-curso.md`: pedidos del usuario con su frase exacta.
- `bitacora/README.md`: registro cronológico.
- `despliegue/README.md`: Railway, variables de entorno y comandos (IN-xx).
- `api/_base_de_datos.md`: tablas, estados, integridad y migraciones (MD-xx).
- `api/arquitectura/README.md`: capas y módulos del backend (AR-01 a AR-09).
- `api/arquitectura/api.md`: autenticación, convenciones, errores, paginación y mapa de endpoints. Contrato único que también usa el front.
- `api/reglas/REGLAS.md`: reglas BE-xx y API-xx.
- `api/specs/`: SPEC-01 a SPEC-08 del backend.
- `api/tecnologias/README.md`: stack del backend con versiones.
- `api/calidad/fallos-y-trampas.md`: trampas del backend (B-21+).
- `api/calidad/patrones-de-solucion.md`: método SDD, terminado y recetas (P-21+).
- `front/arquitectura/README.md`: Feature-Sliced Design (AR-10+).
- `front/arquitectura/rutas.md`: rutas, guardas y estados del sistema.
- `front/arquitectura/datos.md`: cliente HTTP, tipos, errores, caché y fechas.
- `front/diseno/README.md`: reglas de UI (UI-xx) y prioridad por rol.
- `front/diseno/tema.md`: shadcn/ui, tokens y cómo recolorear (TM-xx).
- `front/diseno/responsive.md`: móvil primero (RS-xx).
- `front/diseno/componentes.md`: inventario de componentes.
- `front/reglas/REGLAS.md`: reglas FSD, FE y A11Y.
- `front/specs/`: plantilla, índice y SPEC-11 a SPEC-16.
- `front/tecnologias/README.md`: stack del frontend con versiones.
- `front/calidad/fallos-y-trampas.md`: trampas del frontend (B-01 a B-20).
- `front/calidad/patrones-de-solucion.md`: método, terminado, recetas (P-01+) y recorridos (E2E).
- `front/correcciones_mi_causita/`: plan de correcciones de diseño del 2026-12-13 (PEN-19), con el pedido y las capturas.
