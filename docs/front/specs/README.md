# Specs del frontend

## Índice

- SPEC-11 Marco, sesión y guardas. `SPEC-11-marco-y-sesion.md`. Implementada (sin revisar en navegador).
- SPEC-12 Inicio de sesión. `SPEC-12-login.md`. Implementada (sin revisar en navegador).
- SPEC-13 Inicio del día. `SPEC-13-inicio.md`. Propuesta.
- SPEC-14 Alquileres. `SPEC-14-alquileres.md`. Propuesta.
- SPEC-15 Gestión de usuarios. `SPEC-15-usuarios.md`. Propuesta.
- SPEC-16 Reporte Excel. `SPEC-16-reporte.md`. Propuesta.
- SPEC-17 Clientes. `SPEC-17-clientes.md`. Implementada (sin revisar en navegador).

## Plantilla

```markdown
# SPEC-NN Pantalla o función

Estado: propuesta | en curso | implementada | verificada en navegador.
Relacionadas: RQ-xx, PEN-xx, ADR-xx.
Slices: `pages/<x>`, `features/<y>`, `entities/<z>`.

## Objetivo

Quién hace qué y para qué.

## Ruta y acceso

Ruta, rol requerido y qué pasa sin sesión o sin permiso.

## Contrato con la API

Endpoints, campos que se usan y errores por `code`.

## Estados

Carga, vacío, error, sin permiso, parcial y guardando.

## Escritorio y móvil

Qué cambia en cada uno: orden, columnas, tabla o tarjetas, dónde quedan las acciones.

## Textos

Claves en `shared/i18n/es/`.

## Criterios de aceptación

- CA-01 Resultado comprobable.
- CA-02 A 360 px la página no se desplaza en horizontal y los controles miden al menos 44 px.
- CA-03 El recorrido se completa con teclado y el foco se ve.
```
