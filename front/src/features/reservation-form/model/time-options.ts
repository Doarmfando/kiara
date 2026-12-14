// Horas escritas a mano: duracion, cruces y lo ya reservado en el dia (SPEC-14, ADR-18).
import type { Availability, DayReservation } from '@/entities/reservation'
import { addDays, limaEpoch, minutesToTime, timeToMinutes } from '@/shared/lib/dates'
import { TIME_PATTERN } from './form'

// Duracion inicial mientras llega la de la cancha (la API devuelve default_duration_minutes).
export const FALLBACK_MINUTES = 60

/** Minutos de inicio a fin; si el fin es menor, termina al dia siguiente. 0 si falta una hora. */
export function durationBetween(start: string, end: string): number {
  if (!TIME_PATTERN.test(start) || !TIME_PATTERN.test(end) || start === end) return 0
  const diff = timeToMinutes(end) - timeToMinutes(start)
  return diff > 0 ? diff : diff + 1440
}

/** True si la hora de fin cae al dia siguiente de la fecha elegida. */
export function endsNextDay(start: string, end: string): boolean {
  return durationBetween(start, end) > 0 && timeToMinutes(end) <= timeToMinutes(start)
}

export function addMinutes(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes)
}

/** True si la hora cae en el paso de la cancha (19:00, 19:30...). */
export function onStep(time: string, step: number): boolean {
  return timeToMinutes(time) % step === 0
}

/** La reserva que se cruza con el horario elegido, sin contar la que se esta editando. */
export function findConflict(
  availability: Availability,
  date: string,
  start: string,
  minutes: number,
  excludeId?: number,
): DayReservation | undefined {
  const begin = limaEpoch(date, start)
  const finish = begin + minutes * 60_000
  return availability.reservations.find(
    (reservation) =>
      reservation.id !== excludeId &&
      Date.parse(reservation.starts_at) < finish &&
      Date.parse(reservation.ends_at) > begin,
  )
}

/** Reservas que ocupan alguna parte del dia consultado, en orden de hora. */
export function takenOnDay(availability: Availability, excludeId?: number): DayReservation[] {
  const dayStart = limaEpoch(availability.date, '00:00')
  const dayEnd = limaEpoch(addDays(availability.date, 1), '00:00')
  return availability.reservations
    .filter(
      (reservation) =>
        reservation.id !== excludeId &&
        Date.parse(reservation.starts_at) < dayEnd &&
        Date.parse(reservation.ends_at) > dayStart,
    )
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
}
