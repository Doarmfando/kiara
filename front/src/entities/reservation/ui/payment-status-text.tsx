// Estado financiero independiente del estado operativo.
import { t } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/status-badge'
import type { PaymentStatus } from '../model/types'

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  return <StatusBadge tone={status}>{t.reservation.paymentStatus[status]}</StatusBadge>
}
