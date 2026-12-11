// Horas de inicio y de fin que ofrece el formulario, sin cruces (SPEC-14 CA-01, CA-11, CA-13).
import type { Availability } from '@/entities/reservation'
import { limaEpoch, minutesToTime, timeToMinutes } from '@/shared/lib/dates'
import { t } from '@/shared/i18n'

export const OTHER = 'other'
// Tope practico de duracion que ofrece la lista de horas de fin.
const MAX_MINUTES = 12 * 60

export type StartOption = { value: string; date: string; time: string; label: string; maxFree: number }

/** Minutos libres desde una fecha y hora hasta la siguiente reserva (sin contar `excludeId`). */
export function freeMinutesFrom(
  availability: Availability,
  date: string,
  time: string,
  excludeId?: number,
): number {
  const start = limaEpoch(date, time)
  let limit = MAX_MINUTES
  for (const reservation of availability.reservations) {
    if (reservation.id === excludeId) continue
    const begins = Date.parse(reservation.starts_at)
    const ends = Date.parse(reservation.ends_at)
    if (begins <= start && ends > start) return 0
    if (begins >= start) limit = Math.min(limit, (begins - start) / 60_000)
  }
  return Math.floor(limit)
}

/** Bloques libres de la jornada (los de la propia reserva cuentan como libres al editar). */
export function journeyStartOptions(availability: Availability, excludeId?: number): StartOption[] {
  return availability.slots
    .filter((slot) => slot.is_free || slot.reservation?.id === excludeId)
    .map((slot) => {
      let maxFree = freeMinutesFrom(availability, slot.date, slot.start_time, excludeId)
      if (slot.is_free && excludeId === undefined) maxFree = Math.min(maxFree, slot.max_free_minutes)
      const late = slot.date !== availability.date
      return {
        value: `${slot.date}|${slot.start_time}`,
        date: slot.date,
        time: slot.start_time,
        label: late ? `${slot.start_time} ${t.reservation.lateNight}` : slot.start_time,
        maxFree,
      }
    })
    .filter((option) => option.maxFree >= availability.slot_minutes)
}

/** "Otra hora": cualquier hora libre del dia de calendario (ADR-16, CA-14). */
export function anyTimeOptions(availability: Availability, excludeId?: number): StartOption[] {
  const step = availability.slot_minutes
  const options: StartOption[] = []
  for (let minutes = 0; minutes < 1440; minutes += step) {
    const time = minutesToTime(minutes)
    const maxFree = freeMinutesFrom(availability, availability.date, time, excludeId)
    if (maxFree >= step) {
      options.push({ value: time, date: availability.date, time, label: time, maxFree })
    }
  }
  return options
}

export type EndOption = { minutes: number; label: string }

/** Horas de fin en pasos de `step`, sin pasar de `maxFree` (CA-09, CA-11). */
export function endOptions(startTime: string, maxFree: number, step: number): EndOption[] {
  const options: EndOption[] = []
  const begin = timeToMinutes(startTime)
  for (let minutes = step; minutes <= Math.min(maxFree, MAX_MINUTES); minutes += step) {
    const nextDay = begin + minutes >= 1440 ? ` ${t.reservation.nextDay}` : ''
    options.push({
      minutes,
      label: `${minutesToTime(begin + minutes)}${nextDay} · ${t.reservation.duration(minutes)}`,
    })
  }
  return options
}
