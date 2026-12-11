# SPEC-01 Autenticación y sesión

Estado: implementada el 2026-12-10, verificada con `api/tests/test_auth.py` (sin navegador).
Relacionadas: RQ-01, RQ-02, PEN-07, ADR-07, DA-15.

## Objetivo

Cualquier usuario activo inicia sesión con usuario y contraseña y mantiene la sesión en una cookie segura.

## Reglas

- El usuario se compara en minúsculas y sin espacios al borde.
- Usuario inexistente, contraseña errónea o usuario inactivo dan el mismo error, para no revelar cuál falló.
- La cookie es `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/api` y dura `JWT_EXPIRE_HOURS`.
- Cada petición con sesión vuelve a leer el usuario: si fue desactivado, 401.
- Sin límite de intentos fallidos (DA-15).
- `uv run python -m app.cli create-superadmin --username <u> --full-name "<n>"` pide la contraseña dos veces sin mostrarla (8 caracteres o más) y crea un superadmin. Si el usuario ya existe, falla sin cambiar nada.
- Si el usuario no existe se verifica igual contra un hash de referencia, para no revelar por el tiempo de respuesta qué usuarios existen.
- Un cuerpo que no es JSON (por ejemplo, un formulario de otro sitio) se rechaza con 400.

## Contrato

- `POST /api/auth/login`: entrada `{username, password}`. Salida 200 `{id, username, full_name, role}` y `Set-Cookie`. Errores 400 `VALIDATION_ERROR`, 401 `INVALID_CREDENTIALS`. Público.
- `POST /api/auth/logout`: sin cuerpo. 204 y borra la cookie. Con sesión.
- `GET /api/auth/me`: 200 `{id, username, full_name, role}`. 401 `NOT_AUTHENTICATED`. Con sesión.

## Casos límite

- Cookie vencida o manipulada: 401 `NOT_AUTHENTICATED`.
- Logout sin sesión: 204 igualmente.

## Criterios de aceptación

- CA-01 Login correcto devuelve el usuario y una cookie `HttpOnly` con `SameSite=Lax`.
- CA-02 Contraseña errónea y usuario inactivo devuelven el mismo 401 `INVALID_CREDENTIALS`.
- CA-03 Con la cookie, `GET /api/auth/me` devuelve el usuario; sin ella, 401.
- CA-04 Tras desactivar al usuario, su cookie vigente recibe 401.
- CA-05 La respuesta nunca incluye `password_hash`.
- CA-06 `create-superadmin` crea el usuario con rol `superadmin` y la contraseña con hash argon2.