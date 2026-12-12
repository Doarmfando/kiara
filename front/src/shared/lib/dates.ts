import { t } from '@/shared/i18n'

// Fechas y horas del negocio, siempre en America/Lima (FE-09, B-09, B-16).
// Las fechas viajan como texto AAAA-MM-DD y nunca se pasan a `new Date(texto)`.

export const LIMA_TZ = 'America/Lima'
// Peru no cambia de horario: Lima es siempre UTC-5.
const LIMA_OFFSET = '-05:00'

const isoDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: LIMA_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function parts(date: string): [number, number, number] {
  const [y = '0', m = '1', d = '1'] = date.split('-')
  return [Number(y), Number(m), Number(d)]
}

function utcNoon(date: string): Date {
  const [y, m, d] = parts(date)
  return new Date(Date.UTC(y, m - 1, d, 12))
}

/** Fecha de hoy en Lima, AAAA-MM-DD. */
export function todayLima(): string {
  return isoDateFormat.format(new Date())
}

export function addDays(date: string, days: number): string {
  const value = utcNoon(date)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

/** Primer y ultimo dia del mes de una fecha. */
export function monthBounds(date: string): { from: string; to: string } {
  const [y, m] = parts(date)
  const last = new Date(Date.UTC(y, m, 0, 12)).toISOString().slice(0, 10)
  return { from: `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-01`, to: last }
}

const longFormat = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** "Miércoles 9 de diciembre". */
export function formatLongDate(date: string): string {
  const text = longFormat.format(utcNoon(date)).replace(',', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "09/12/2026". */
export function formatShortDate(date: string): string {
  const [y, m, d] = parts(date)
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`
}

const dateTimeFormat = new Intl.DateTimeFormat('es-PE', {
  timeZone: LIMA_TZ,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** Fecha y hora ISO de la API mostrada en Lima: "09/12/2026, 19:00". */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}

export function timeToMinutes(time: string): number {
  const [h = '0', m = '0'] = time.split(':')
  return Number(h) * 60 + Number(m)
}

/** Minutos desde la medianoche a "HH:MM" (da la vuelta pasadas las 24 h). */
export function minutesToTime(minutes: number): string {
  const value = ((minutes % 1440) + 1440) % 1440
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

/** Instante (ms) de una fecha y hora de pared en Lima. */
export function limaEpoch(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00${LIMA_OFFSET}`)
}

/** Añade el cambio de día usando la fecha efectiva de fin en Lima. */
export function formatTimeRange(start: string, end: string, date: string, endsAt: string) {
  const endDate = isoDateFormat.format(new Date(endsAt))
  const days = (utcNoon(endDate).getTime() - utcNoon(date).getTime()) / 86_400_000
  return `${start} – ${end}${days > 0 ? ' ' + t.reservation.dayOffset(days) : ''}`
}
