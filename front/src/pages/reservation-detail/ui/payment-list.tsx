// Pagos de una reserva: fecha, metodo, monto y si fue anulado; "Anular pago" solo para S y A.
import type { Payment } from '@/entities/reservation'
import { VoidPayment } from '@/features/payments'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib/dates'
import { formatMoney } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'

type Props = { reservationId: number; payments: Payment[]; canVoid: boolean }

export function PaymentList({ reservationId, payments, canVoid }: Props) {
  if (payments.length === 0) return <p className="text-muted-foreground">{t.payment.empty}</p>
  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {payments.map((payment) => (
        <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
          <div className={cn('flex flex-col', payment.is_voided && 'text-muted-foreground')}>
            <span className={cn('font-medium tabular-nums', payment.is_voided && 'line-through')}>
              {`${formatMoney(payment.amount)} · ${t.payment.methods[payment.method]}`}
            </span>
            <span className="text-sm text-muted-foreground">{formatDateTime(payment.paid_at)}</span>
            {payment.is_voided && (
              <span className="text-sm">{`${t.payment.voided}: ${payment.void_reason ?? ''}`}</span>
            )}
          </div>
          {canVoid && !payment.is_voided && (
            <VoidPayment reservationId={reservationId} paymentId={payment.id} />
          )}
        </li>
      ))}
    </ul>
  )
}
