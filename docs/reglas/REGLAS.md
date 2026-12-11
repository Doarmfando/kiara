# Reglas generales (GEN)

Aplican a `api/` y `front/`. Una regla se cambia aquí antes que en el código. Las reglas propias están en `docs/api/reglas/REGLAS.md` y `docs/front/reglas/REGLAS.md`.

- GEN-01 Docs con listas e IDs, sin tablas ni separadores. Un tema por archivo.
- GEN-02 Sin nombres, teléfonos ni correos reales; datos sintéticos (`persona1@example.com`, `999000001`).
- GEN-03 Bitácora con fecha, hora, zona y evidencia real. No inventar resultados.
- GEN-04 Código, rutas y nombres en inglés; docs, conversación y textos visibles en español.
- GEN-05 Reutilizar antes de crear; un módulo, una responsabilidad.
- GEN-06 Sin emojis en código, comentarios, textos visibles ni docs.
- GEN-07 Secretos solo en `.env` local o en variables de Railway.
- GEN-08 Ninguna dependencia nueva sin preguntar al usuario y sin ADR.
- GEN-09 Hora de negocio: America/Lima. Ninguna fecha se interpreta con la zona del servidor ni del dispositivo.
- GEN-10 Montos en soles con dos decimales y tipo exacto (`Decimal` en Python, `numeric(10,2)` en la base, cadena en JSON).
- GEN-11 Los textos que ve quien usa la app van con palabras del día a día, no técnicas ni contables (por ejemplo "Falta cobrar" y no "Saldo"; nada de "jornada"). Ante la duda, se pregunta al usuario. Vale para las pantallas y para los mensajes de error de la API.
- GEN-12 Respuestas al usuario: hablar simple, como con alguien que no programa: palabras del día a día y un ejemplo si ayuda. Sin códigos internos (PEN, DA, ADR, SPEC, CA) ni nombres de archivos o funciones, salvo que el usuario los pida.
