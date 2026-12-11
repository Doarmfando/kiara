# SPEC-16 Reporte Excel

Estado: implementada el 2026-12-10; verificada con `pnpm lint`, `pnpm build` y llamadas por el proxy de Vite. Sin revisión en navegador.
Relacionadas: RQ-13, RQ-14, PEN-15, SPEC-07, ADR-10, DA-08.
Slices: `features/report-download`, usada en `pages/reservations`.

## Objetivo

El administrador descarga el Excel para el contador eligiendo antes el rango de fechas (o "Todo"), las columnas y si incluye anuladas.

## Ruta y acceso

Botón "Descargar reporte" en `/reservations`. Solo S y A; el trabajador no ve el botón y el backend responde 403 igual.

## Flujo

1. Clic en "Descargar reporte": abre un `Dialog`.
2. Fechas: "Rango de fechas" (por defecto, con Desde y Hasta prellenados con el mes actual) o "Todo".
3. Columnas: lista de casillas de `GET /api/reports/columns`; vienen marcadas las que tienen `default: true` y desmarcadas las demás. Enlaces "Marcar todas" y "Restablecer". Al menos una marcada para poder descargar.
4. "¿Incluir reservas anuladas?": casilla junto a las fechas, desmarcada por defecto, porque normalmente no se quieren (DA-08, confirmada). Al marcarla se sugiere marcar también "Estado" y "Motivo de anulación", sin forzarlo.
5. Resumen antes de confirmar: "Se descargarán las reservas del 01/12/2026 al 31/12/2026, 11 columnas, sin anuladas".
6. Acción principal "Descargar". Llama a `GET /api/reports/reservations.xlsx` con `date_from`, `date_to` (o sin ellos para "Todo"), `columns` en el orden de la lista e `include_cancelled`.
7. Al terminar, cierra el diálogo y muestra "Reporte descargado".

Las elecciones no se guardan entre descargas (FE-10); cada vez se parte de los valores por defecto.

## Contrato con la API

- `GET /api/reports/columns` (clave `['report-columns']`).
- `GET /api/reports/reservations.xlsx?date_from&date_to&include_cancelled&columns`, con la función `download` del cliente (`docs/front/arquitectura/datos.md`).
- Errores: `INVALID_DATE_RANGE` bajo los campos de fecha; `INVALID_COLUMNS` como aviso; `FORBIDDEN` como aviso.

## Estados

Cargando columnas (`Skeleton`), descargando (botón deshabilitado con "Descargando"), error con aviso.

## Escritorio y móvil

`Dialog` en ambos. Columnas en dos columnas de casillas desde `md:`, una en móvil. En móvil, Desde y Hasta uno debajo del otro y el contenido del diálogo con desplazamiento vertical; el botón "Descargar" siempre visible abajo.

## Textos

`shared/i18n/es/report.ts`.

## Criterios de aceptación

- CA-01 No se descarga nada sin pasar por la confirmación del diálogo.
- CA-02 "Desde" posterior a "Hasta" se marca antes de llamar a la API.
- CA-03 Al abrir, "Incluir anuladas" está desmarcada y las columnas por defecto marcadas.
- CA-04 Desmarcar todas las columnas deshabilita "Descargar".
- CA-05 El archivo descargado trae solo las columnas marcadas, en el orden de la lista.
- CA-06 El trabajador no ve el botón.
- CA-07 El diálogo se completa con teclado, cada casilla tiene etiqueta y el foco vuelve al botón al cerrar.
