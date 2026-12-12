// Estado financiero independiente del estado operativo.
import { CircleCheck, CircleDollarSign, Clock3 } from 'lucide-react'
import { t } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/status-badge'
import type { PaymentStatus } from '../model/types'

const icons = { pending: Clock3, partial: CircleDollarSign, paid: CircleCheck }

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  return <StatusBadge tone={status} icon={icons[status]}>{t.reservation.paymentStatus[status]}</StatusBadge>
}
