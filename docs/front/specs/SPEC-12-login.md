# SPEC-12 Inicio de sesión

Estado: implementada el 2026-12-10, verificada solo por compilación; falta revisarla en navegador (CA-01 a CA-05). Archivos: `pages/login`, `features/auth` (`login-form.tsx`, `auth-mutations.ts`). La redirección a `next` la hace el guard de `/login` al ver la sesión; `next` solo acepta rutas internas (`shared/lib/safe-next.ts`).
Relacionadas: RQ-01, PEN-09, SPEC-01.
Slices: `pages/login`, `features/auth`.

## Objetivo

Cualquier usuario entra con su usuario y contraseña.

## Ruta y acceso

`/login`, pública. Con sesión activa redirige a `/` (o a `next`).

## Contrato con la API

- `POST /api/auth/login` `{username, password}`. Éxito: guarda el usuario en `['me']` y navega a `next` o `/`.
- Errores: `INVALID_CREDENTIALS` muestra "Usuario o contraseña incorrectos" bajo el formulario; `VALIDATION_ERROR` marca los campos.

## Estados

- Enviando: botón deshabilitado con texto "Ingresando".
- Error de red: aviso con `sonner`.

## Escritorio y móvil

Formulario centrado, una columna, ancho máximo `max-w-sm`. En móvil ocupa el ancho con margen; el botón al ancho completo.

## Textos

`shared/i18n/es/auth.ts`.

## Criterios de aceptación

- CA-01 Credenciales correctas llevan a `/` o a `next`.
- CA-02 Credenciales erróneas muestran el mensaje sin borrar el usuario escrito.
- CA-03 Enter en el campo de contraseña envía el formulario.
- CA-04 A 360 px no hay desplazamiento horizontal; campos de 16 px o más (sin zoom en iPhone).
- CA-05 Campos con etiqueta visible; el recorrido se completa con teclado.
