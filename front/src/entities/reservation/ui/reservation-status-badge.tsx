// Estado operativo, incluida la finalización calculada por la API.
import { Ban, CalendarCheck, CheckCheck } from 'lucide-react'
import { t } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/status-badge'
import type { ReservationStatus } from '../model/types'

export function ReservationStatusBadge({ status, finished }: { status: ReservationStatus; finished: boolean }) {
  if (status === 'cancelled') return <StatusBadge tone="cancelled" icon={Ban}>{t.reservation.status.cancelled}</StatusBadge>
  if (finished) return <StatusBadge tone="finished" icon={CheckCheck}>{t.reservation.finished}</StatusBadge>
  return <StatusBadge tone="reserved" icon={CalendarCheck}>{t.reservation.status.active}</StatusBadge>
}
