export const report = {
  open: 'Descargar reporte',
  title: 'Descargar reporte',
  description: 'Elige las fechas y las columnas del Excel para el contador.',
  range: 'Rango de fechas',
  all: 'Todo',
  from: 'Desde',
  to: 'Hasta',
  includeCancelled: '¿Incluir reservas anuladas?',
  cancelledHint: 'Sugerencia: marca también "Estado" y "Motivo de anulación".',
  columns: 'Columnas',
  checkAll: 'Marcar todas',
  reset: 'Restablecer',
  rangeInvalid: '"Desde" no puede ser posterior a "Hasta".',
  rangeRequired: 'Elige las dos fechas.',
  noColumns: 'Marca al menos una columna.',
  summary: (range: string, columns: number, cancelled: boolean) =>
    `Se descargarán ${range}, ${columns} ${columns === 1 ? 'columna' : 'columnas'}, ${
      cancelled ? 'con anuladas' : 'sin anuladas'
    }.`,
  summaryRange: (from: string, to: string) => `las reservas del ${from} al ${to}`,
  summaryAll: 'todas las reservas',
  download: 'Descargar',
  downloading: 'Descargando',
  done: 'Reporte descargado',
  cancel: 'Cancelar',
}
