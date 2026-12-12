// Inicio operativo con indicadores, reservas y horas disponibles de la jornada.
import { Banknote, CalendarDays, ChevronRight, Clock3, Plus, Smartphone, Wallet } from 'lucide-react'
import { Link } from 'react-router'
import { PaymentStatusText, ReservationStatusBadge } from '@/entities/reservation'
import { paths } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { formatLongDate, formatTimeRange } from '@/shared/lib/dates'
import { formatMoney, toCents } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { useDashboard } from '../api/dashboard-query'

export function HomePage() {
  const dashboard = useDashboard()
  if (dashboard.isPending) return <LoadingBlock rows={6} />
  if (dashboard.isError) return <ErrorBlock error={dashboard.error} onRetry={() => dashboard.refetch()} />

  const { date, reservations, free_slots: freeSlots, totals } = dashboard.data
  const hasBalance = toCents(totals.balance_total) > 0
  const figures = [
    { label: t.home.count, value: String(totals.count), icon: CalendarDays, tone: 'bg-primary-subtle text-primary' },
    { label: t.home.paidYape, value: formatMoney(totals.paid_yape), icon: Smartphone, tone: 'bg-yape-surface text-yape-ink' },
    { label: t.home.paidCash, value: formatMoney(totals.paid_cash), icon: Banknote, tone: 'bg-cash-surface text-cash-ink' },
    { label: t.home.balance, value: formatMoney(totals.balance_total), icon: Wallet, tone: hasBalance ? 'bg-pending-surface text-pending-ink' : 'bg-muted text-muted-foreground' },
  ]
  const days = [...new Set(freeSlots.map((slot) => slot.date))]

  return (
    <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
      <PageHeader title={formatLongDate(date)} description={t.home.summary} actions={
        <Button asChild className="h-11 px-4">
          <Link to={paths.reservationNew(date)} state={{ returnTo: "/" }}><Plus aria-hidden="true" />{t.reservation.newAction}</Link>
        </Button>
      } />

      <section aria-label={t.home.totals} aria-describedby="journey-totals-scope">
        <dl className="grid grid-cols-2 gap-2.5 sm:gap-3 @2xl:grid-cols-4">
          {figures.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="surface flex flex-col gap-2 p-3.5 sm:p-4 lg:p-[18px]">
              <div className="flex min-w-0 items-center gap-2">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', tone)}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <dt className="text-xs leading-tight font-medium text-muted-foreground sm:text-sm">{label}</dt>
              </div>
              <dd className={cn('break-words text-xl leading-tight font-semibold tracking-tight tabular-nums sm:text-[1.5rem]', label === t.home.balance && hasBalance && 'text-pending-ink')}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p id="journey-totals-scope" className="mt-2 text-xs text-muted-foreground">{t.home.totalsScope}</p>
      </section>

      <div className="grid min-w-0 items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_15.5rem] @4xl:grid-cols-[minmax(0,1fr)_300px] lg:gap-5">
        <section className="surface">
          <h2 className="border-b px-4 py-4 text-base font-semibold sm:px-5">{t.home.reservations}</h2>
          {reservations.length === 0 ? (
            <EmptyBlock title={t.home.emptyTitle} text={t.home.emptyAction} icon={CalendarDays} embedded />
          ) : (
            <ul className="divide-y">
              {reservations.map((item) => (
                <li key={item.id}>
                  <Link
                    to={paths.reservation(item.id)} state={{ returnTo: "/" }}
                    className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-4 py-3 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5 @3xl:grid-cols-[10rem_minmax(0,1fr)_minmax(8rem,auto)_auto]"
                  >
                    <span className="min-w-0 text-sm font-semibold tabular-nums">{formatTimeRange(item.start_time, item.end_time, item.date, item.ends_at)}</span>
                    <ChevronRight aria-hidden="true" className="row-span-3 size-4 text-muted-foreground @3xl:order-last @3xl:row-span-1" />
                    <span className="min-w-0 truncate text-sm font-medium" title={item.customer.full_name}>{item.customer.full_name}</span>
                    <span className="flex min-w-0 flex-wrap items-center gap-1.5 @3xl:justify-end">
                      {item.is_finished && <ReservationStatusBadge status={item.status} finished />}
                      <PaymentStatusText status={item.payment_status} />
                      {toCents(item.balance) > 0 && (
                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                          {t.reservation.balance} <strong className="font-semibold text-foreground">{formatMoney(item.balance)}</strong>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface p-4 sm:p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
            <Clock3 aria-hidden="true" className="size-4 text-primary" />{t.home.freeSlots}
          </h2>
          {days.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.home.noFreeSlots}</p>
          ) : (
            <div className="space-y-2.5">
              {days.map((day) => (
                <div key={day} className="space-y-2">
                  {day !== date && <p className="border-t pt-3 text-xs font-medium text-muted-foreground">{t.home.nextDay}</p>}
                  <ul className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    {freeSlots.filter((slot) => slot.date === day).map((slot) => (
                      <li key={slot.start_time}>
                        <Button asChild variant="outline" className="h-11 w-full px-1 tabular-nums not-disabled:hover:bg-primary-subtle not-disabled:hover:text-primary">
                          <Link to={paths.reservationNew(slot.date, slot.start_time)} state={{ returnTo: "/" }} aria-label={t.home.freeSlotLabel(slot.start_time, slot.end_time, day !== date)}>
                            {slot.start_time}
                          </Link>
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
