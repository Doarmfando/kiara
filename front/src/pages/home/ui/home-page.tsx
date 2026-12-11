// Inicio: jornada en curso con totales del dia, reservas y horarios libres (SPEC-13).
import { Link } from 'react-router'
import { PaymentStatusText } from '@/entities/reservation'
import { t } from '@/shared/i18n'
import { paths } from '@/shared/config/routes'
import { formatLongDate } from '@/shared/lib/dates'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { useDashboard } from '../api/dashboard-query'

export function HomePage() {
  const dashboard = useDashboard()

  if (dashboard.isPending) return <LoadingBlock rows={6} />
  if (dashboard.isError) return <ErrorBlock error={dashboard.error} onRetry={() => dashboard.refetch()} />

  const { date, reservations, free_slots: freeSlots, totals } = dashboard.data
  const figures = [
    { label: t.home.count, value: String(totals.count) },
    { label: t.home.paidYape, value: formatMoney(totals.paid_yape) },
    { label: t.home.paidCash, value: formatMoney(totals.paid_cash) },
    { label: t.home.balance, value: formatMoney(totals.balance_total) },
  ]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold">{formatLongDate(date)}</h1>
        <Button asChild className="h-11 md:h-9">
          <Link to={paths.reservationNew(date)}>{t.reservation.newAction}</Link>
        </Button>
      </header>

      <section aria-label={t.home.totals}>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y py-4 md:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col">
              <dt className="text-sm text-muted-foreground">{figure.label}</dt>
              <dd className="text-xl font-semibold tabular-nums">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-8 md:grid-cols-[1fr_16rem]">
        <section className="flex min-w-0 flex-col gap-3">
          <h2 className="text-lg font-semibold">{t.home.reservations}</h2>
          {reservations.length === 0 ? (
            <EmptyBlock text={t.home.empty} />
          ) : (
            <ul className="flex flex-col divide-y rounded-lg border">
              {reservations.map((item) => (
                <li key={item.id}>
                  <Link
                    to={paths.reservation(item.id)}
                    className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="font-medium tabular-nums">{`${item.start_time} - ${item.end_time}`}</span>
                    <span className="min-w-0 flex-1 truncate">{item.customer.full_name}</span>
                    <PaymentStatusText status={item.payment_status} />
                    {item.balance !== '0.00' && (
                      <span className="text-sm text-muted-foreground">{`${t.reservation.balance}: ${formatMoney(item.balance)}`}</span>
                    )}
                    {item.is_finished && <span className="text-sm text-muted-foreground">{t.reservation.finished}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t.home.freeSlots}</h2>
          {freeSlots.length === 0 ? (
            <p className="text-muted-foreground">{t.home.noFreeSlots}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 md:grid-cols-2">
              {freeSlots.map((slot) => (
                <li key={`${slot.date}-${slot.start_time}`}>
                  <Button asChild variant="outline" className="h-11 w-full tabular-nums md:h-9">
                    <Link
                      to={paths.reservationNew(slot.date, slot.start_time)}
                      aria-label={t.home.freeSlotLabel(slot.start_time, slot.end_time)}
                    >
                      {slot.start_time}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
