// Historial de cobros, con los pagos anulados visibles y su motivo.
import { Ban } from 'lucide-react'
import { PaymentMethodBadge, type Payment } from '@/entities/reservation'
import { VoidPayment } from '@/features/payments'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib/dates'
import { formatMoney } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'
import { StatusBadge } from '@/shared/ui/status-badge'

export function PaymentList({ reservationId, payments, canVoid }: { reservationId: number; payments: Payment[]; canVoid: boolean }) {
  if (payments.length === 0) return <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">{t.payment.empty}</p>
  return (
    <ul className="divide-y">
      {payments.map((payment) => {
        const amount = formatMoney(payment.amount)
        return (
          <li key={payment.id} className="grid min-w-0 gap-2 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn('break-words text-sm font-semibold tabular-nums', payment.is_voided && 'text-muted-foreground line-through')}>{amount}</span>
                  <PaymentMethodBadge method={payment.method} />
                  {payment.is_voided && <StatusBadge tone="cancelled" icon={Ban}>{t.payment.voided}</StatusBadge>}
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">{formatDateTime(payment.paid_at)}</p>
              </div>
              {canVoid && !payment.is_voided && (
                <VoidPayment
                  reservationId={reservationId} paymentId={payment.id}
                  target={t.payment.voidTarget(amount, t.payment.methods[payment.method] ?? '')}
                />
              )}
            </div>
            {payment.is_voided && payment.void_reason && <p className="break-words text-xs text-muted-foreground">{payment.void_reason}</p>}
          </li>
        )
      })}
    </ul>
  )
}
