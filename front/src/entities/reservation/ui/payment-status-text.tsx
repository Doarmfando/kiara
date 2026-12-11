// Estado de pago en texto, con un punto que no es la unica senal (A11Y-03).
import { cn } from '@/shared/lib/utils'
import { t } from '@/shared/i18n'
import type { PaymentStatus } from '../model/types'

const DOT: Record<PaymentStatus, string> = {
  pending: 'bg-destructive',
  partial: 'bg-primary/50',
  paid: 'bg-primary',
}

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className={cn('size-2 rounded-full', DOT[status])} />
      {t.reservation.paymentStatus[status]}
    </span>
  )
}
