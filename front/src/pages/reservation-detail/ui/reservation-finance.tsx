// Resumen de saldo y acceso a cobrar antes del historial.
import { CircleCheck, Wallet } from 'lucide-react'
import { PaymentStatusText, type ReservationDetail } from '@/entities/reservation'
import { AddPaymentForm } from '@/features/payments'
import { t } from '@/shared/i18n'
import { formatMoney, toCents } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'

export function ReservationFinance({ data }: { data: ReservationDetail }) {
  const price = toCents(data.price)
  const paid = toCents(data.paid_amount)
  const hasBalance = toCents(data.balance) > 0
  const active = data.status === 'active'
  const ratio = price > 0 ? Math.max(0, Math.min(paid, price)) : null

  return (
    <section className="surface">
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Wallet aria-hidden="true" className="size-4 text-primary" />{t.payment.summary}
          </h2>
          <PaymentStatusText status={data.payment_status} />
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
          <div className="col-span-2">
            <dt className="text-xs font-medium text-muted-foreground">{t.reservation.balance}</dt>
            <dd className={cn('break-words text-[1.75rem] leading-tight font-semibold tracking-tight tabular-nums', hasBalance && 'text-pending-ink')}>{formatMoney(data.balance)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{t.reservation.price}</dt>
            <dd className="break-words text-sm font-semibold tabular-nums">{formatMoney(data.price)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{t.reservation.paid}</dt>
            <dd className="break-words text-sm font-semibold tabular-nums">{formatMoney(data.paid_amount)}</dd>
          </div>
        </dl>
        {ratio !== null && (
          <progress
            value={ratio} max={price}
            aria-label={t.payment.progress(formatMoney(data.paid_amount), formatMoney(data.price))}
            className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
          />
        )}
      </div>
      {active && hasBalance && <div className="border-t p-4 sm:p-5"><AddPaymentForm reservation={data} /></div>}
      {active && !hasBalance && (
        <p className="mx-4 mb-4 flex items-center gap-2 rounded-lg bg-paid-surface px-3 py-2 text-sm font-semibold text-paid-ink sm:mx-5">
          <CircleCheck aria-hidden="true" className="size-4" />{t.payment.complete}
        </p>
      )}
    </section>
  )
}
