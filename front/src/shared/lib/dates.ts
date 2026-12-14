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

const limaClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: LIMA_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** Fecha y hora ISO de la API mostrada en Lima: "09/12/2026, 7:00 p. m.". */
export function formatDateTime(iso: string): string {
  const value = new Date(iso)
  return `${formatShortDate(isoDateFormat.format(value))}, ${formatTime(limaClock.format(value))}`
}

// Las horas se muestran en formato de 12 horas con a. m. y p. m. (pedido del 2026-12-13).
// La API y el formulario siguen trabajando con "HH:MM" de 24 horas.
export type Period = 'am' | 'pm'
const NBSP = ' '
const periodText = (period: Period) => t.time[period].replaceAll(' ', NBSP)
const pad = (value: number) => String(value).padStart(2, '0')

/** "19:30" -> { hour: 7, minute: "30", period: "pm" }; "00:00" -> 12 a. m. */
export function clock12(time: string): { hour: number; minute: string; period: Period } {
  const total = ((timeToMinutes(time) % 1440) + 1440) % 1440
  const hours = Math.floor(total / 60)
  return { hour: hours % 12 || 12, minute: pad(total % 60), period: hours < 12 ? 'am' : 'pm' }
}

/** "19:30" -> "7:30 p. m.". */
export function formatTime(time: string): string {
  const { hour, minute, period } = clock12(time)
  return `${hour}:${minute}${NBSP}${periodText(period)}`
}

/** "7:00 – 8:30 p. m."; si cambia de a. m. a p. m., ambas: "11:00 p. m. – 1:00 a. m.". */
export function formatClockRange(start: string, end: string): string {
  const from = clock12(start)
  const first = from.period === clock12(end).period ? `${from.hour}:${from.minute}` : formatTime(start)
  return `${first} – ${formatTime(end)}`
}

/**
 * Lo escrito en un campo de hora ("7", "730", "7:30", "7:30 pm", "19:30") a "HH:MM" de 24 horas.
 * `period` es el a. m. o p. m. elegido; una "a" o "p" escrita, o una hora de 13 a 23, manda. null si no se entiende.
 */
export function parseTime12(text: string, period: Period): { value: string; period: Period } | null {
  const match = /^(\d{1,2})(?::?(\d{2}))?\s*(?:([ap])\.?\s*(?:m\.?)?)?$/i.exec(text.trim())
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2] ?? '0')
  if (hour > 23 || minute > 59) return null
  const typed = match[3]?.toLowerCase()
  let chosen: Period = typed === 'a' ? 'am' : typed === 'p' ? 'pm' : period
  let hours24: number
  if (hour === 0) {
    hours24 = 0
    chosen = 'am'
  } else if (hour > 12) {
    hours24 = hour
    chosen = 'pm'
  } else {
    hours24 = (hour % 12) + (chosen === 'pm' ? 12 : 0)
  }
  return { value: `${pad(hours24)}:${pad(minute)}`, period: chosen }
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

/** Rango en 12 horas con el cambio de día, según la fecha efectiva de fin en Lima. */
export function formatTimeRange(start: string, end: string, date: string, endsAt: string) {
  const endDate = isoDateFormat.format(new Date(endsAt))
  const days = (utcNoon(endDate).getTime() - utcNoon(date).getTime()) / 86_400_000
  return `${formatClockRange(start, end)}${days > 0 ? ' ' + t.reservation.dayOffset(days) : ''}`
}
