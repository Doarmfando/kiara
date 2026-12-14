// Proyección explícita de los datos que el cliente puede ver en el PNG: siempre el nombre, nunca el pago.
import type { Reservation } from '@/entities/reservation'
import { t } from '@/shared/i18n'
import { formatClockRange, LIMA_TZ, limaEpoch } from '@/shared/lib/dates'

export type TicketReservation = Pick<Reservation,
  'date' | 'start_time' | 'end_time' | 'ends_at' | 'duration_minutes' | 'status' | 'is_finished'
> & { customer: { full_name: string } }

export type ReservationTicket = {
  variant: 'active' | 'finished' | 'cancelled'
  title: string
  name: string
  date: string
  time: string
  duration: string
  endsNextDay: string
  footer: string
  filename: string
}

const longDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'full', timeZone: LIMA_TZ })
const shortDate = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: LIMA_TZ,
})
const dateKey = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: LIMA_TZ,
})
const joinDuration = new Intl.ListFormat('es-PE', { type: 'conjunction' })

export function reservationTicket(reservation: TicketReservation): ReservationTicket {
  const copy = t.shareReservation
  const variant = reservation.status === 'cancelled' ? 'cancelled' : reservation.is_finished ? 'finished' : 'active'
  const start = limaEpoch(reservation.date, reservation.start_time)
  const end = new Date(reservation.ends_at)
  const date = longDate.format(start)
  const hours = Math.floor(reservation.duration_minutes / 60)
  const minutes = reservation.duration_minutes % 60
  const duration = joinDuration.format([
    ...(hours ? [copy.hours(hours)] : []),
    ...(minutes || !hours ? [copy.minutes(minutes)] : []),
  ])

  return {
    variant,
    title: copy[variant],
    name: reservation.customer.full_name.trim().replace(/\s+/gu, ' '),
    date: date.charAt(0).toLocaleUpperCase('es-PE') + date.slice(1),
    time: formatClockRange(reservation.start_time, reservation.end_time),
    duration: variant === 'cancelled' ? copy.scheduledTime(duration) : copy.playTime(duration),
    endsNextDay: dateKey.format(end) !== reservation.date ? copy.endDate(shortDate.format(end).replace(',', '')) : '',
    footer: copy[`${variant}Note`],
    filename: `${t.nav.appName}_Reserva_${reservation.date}_${reservation.start_time.replace(':', '')}.png`,
  }
}

export function ticketDescription(ticket: ReservationTicket) {
  return [
    t.nav.appName, ticket.title, ticket.name, ticket.date, ticket.time, ticket.duration, ticket.endsNextDay,
    ticket.footer,
  ].filter(Boolean).join(' · ')
}
