// Vista previa con los mismos céntimos, fecha y duración que el formulario.
import { ClipboardList } from 'lucide-react'
import { useWatch, type Control } from 'react-hook-form'
import { t } from '@/shared/i18n'
import { formatLongDate } from '@/shared/lib/dates'
import { AMOUNT_PATTERN, formatMoney, fromCents, toCents } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'
import type { FormValues } from '../model/form'
import type { StartOption } from '../model/time-options'

type Props = { control: Control<FormValues>; start?: StartOption; end?: string; paid?: string }

export function ReservationSummary({ control, start, end, paid }: Props) {
  const [date, duration, mode, name, customerId, label, price, advance] = useWatch({
    control, name: ['date', 'duration', 'customerMode', 'newName', 'customerId', 'customerLabel', 'price', 'advanceAmount'],
  })
  const total = AMOUNT_PATTERN.test(price.trim()) ? toCents(price) : null
  const payment = paid ?? advance.trim()
  const covered = payment === '' ? 0 : AMOUNT_PATTERN.test(payment) ? toCents(payment) : null
  const balance = total !== null && covered !== null ? Math.max(0, total - covered) : null
  const person = (mode === 'new' ? name.trim() : customerId ? label : '') || t.reservation.selectCustomer
  const schedule = start && end ? start.label + ' – ' + end.split(' · ')[0] : t.reservation.selectTime
  const amount = (value: number | null) => value === null ? '–' : formatMoney(fromCents(value))
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(start?.date ?? date) ? formatLongDate(start?.date ?? date) : '–'

  return (
    <aside className="surface p-4 sm:p-5 @4xl:col-start-2 @4xl:row-start-1" aria-label={t.reservation.summary}>
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
        <ClipboardList aria-hidden="true" className="size-4 text-primary" />{t.reservation.summary}
      </h2>
      <dl className="space-y-2.5 text-sm">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5"><dt className="text-muted-foreground">{t.reservation.date}</dt><dd>{validDate}</dd></div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5"><dt className="text-muted-foreground">{t.reservation.columns.time}</dt><dd className="tabular-nums">{schedule}</dd></div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5"><dt className="text-muted-foreground">{t.reservation.durationLabel}</dt><dd>{start && duration > 0 ? t.reservation.duration(duration) : '–'}</dd></div>
        <div className="border-b pb-3"><dt className="text-muted-foreground">{t.customer.label}</dt><dd className="mt-0.5 break-words font-medium">{person}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t.reservation.price}</dt><dd className="min-w-0 break-words font-medium tabular-nums">{amount(total)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{paid === undefined ? t.reservation.paymentStatus.partial : t.payment.recorded}</dt><dd className="min-w-0 break-words font-medium tabular-nums">{amount(covered)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-muted px-3 py-2">
          <dt className="self-center text-sm font-medium">{t.reservation.balance}</dt>
          <dd className={cn('min-w-0 break-words text-xl font-semibold tracking-tight tabular-nums', balance !== null && balance > 0 && 'text-pending-ink')}>{amount(balance)}</dd>
        </div>
      </dl>
    </aside>
  )
}
