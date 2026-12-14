// Inicio del dia: totales, reservas de hoy y tramos libres (SPEC-06, ADR-18).
import { CalendarDays, ChevronRight, Clock3, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { PaymentStatusText, ReservationStatusBadge } from '@/entities/reservation'
import { paths } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { formatClockRange, formatLongDate, formatTime, formatTimeRange } from '@/shared/lib/dates'
import { formatMoney, toCents } from '@/shared/lib/money'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { useDashboard } from '../api/dashboard-query'

// Cuando la lista es ancha va como tabla: hora, cliente, estado, pago, falta cobrar y flecha.
// Los títulos y las filas usan las mismas columnas, y las cinco con datos se reparten el ancho
// por igual (cada una con un mínimo para que no se aprieten).
const COLUMNS = '@2xl/list:grid-cols-[minmax(8rem,1fr)_minmax(0,1fr)_minmax(6rem,1fr)_minmax(6rem,1fr)_minmax(6.5rem,1fr)_1rem]'
const columns = t.reservation.columns

export function HomePage() {
  const dashboard = useDashboard()
  if (dashboard.isPending) return <LoadingBlock rows={6} />
  if (dashboard.isError) return <ErrorBlock error={dashboard.error} onRetry={() => dashboard.refetch()} />

  const { date, reservations, free_slots: freeSlots, totals } = dashboard.data
  const hasBalance = toCents(totals.balance_total) > 0
  const figures = [
    { label: t.home.count, value: String(totals.count), alert: false },
    { label: t.home.paidYape, value: formatMoney(totals.paid_yape), alert: false },
    { label: t.home.paidCash, value: formatMoney(totals.paid_cash), alert: false },
    { label: t.home.balance, value: formatMoney(totals.balance_total), alert: hasBalance },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageHeader title={formatLongDate(date)} description={t.home.summary} actions={
        <Button asChild className="h-11 md:h-8">
          <Link to={paths.reservationNew(date)} state={{ returnTo: '/' }}><Plus aria-hidden="true" />{t.reservation.newAction}</Link>
        </Button>
      } />

      <section aria-label={t.home.totals} aria-describedby="day-totals-scope">
        <dl className="grid grid-cols-2 gap-4 @2xl:grid-cols-4">
          {figures.map(({ label, value, alert }) => (
            <div key={label} className="surface flex flex-col gap-1 p-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className={cn('break-words text-2xl font-semibold tracking-tight tabular-nums', alert && 'text-pending-ink')}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p id="day-totals-scope" className="mt-2 text-xs text-muted-foreground">{t.home.totalsScope}</p>
      </section>

      <div className="grid min-w-0 items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_15.5rem] @4xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="@container/list surface">
          <h2 className="border-b p-4 text-base font-semibold">{t.home.reservations}</h2>
          {reservations.length === 0 ? (
            <EmptyBlock title={t.home.emptyTitle} text={t.home.emptyAction} icon={CalendarDays} embedded />
          ) : (
            <>
              {/* Títulos y datos centrados en cada columna, igual que las tablas de Alquileres y Usuarios. */}
              <div aria-hidden="true" className={cn('hidden gap-x-3 border-b bg-muted/55 px-4 py-2 text-center text-xs font-semibold text-muted-foreground @2xl/list:grid', COLUMNS)}>
                <span>{columns.time}</span>
                <span>{columns.customer}</span>
                <span>{columns.status}</span>
                <span>{columns.paymentStatus}</span>
                <span>{t.reservation.balance}</span>
              </div>
              <ul className="divide-y">
                {reservations.map((item) => {
                  const owes = toCents(item.balance) > 0
                  return (
                    <li key={item.id}>
                      <Link
                        to={paths.reservation(item.id)} state={{ returnTo: '/' }}
                        className={cn('grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 @2xl/list:text-center', COLUMNS)}
                      >
                        <span className="col-start-1 min-w-0 text-sm font-semibold tabular-nums">{formatTimeRange(item.start_time, item.end_time, item.date, item.ends_at)}</span>
                        <span className="col-start-1 min-w-0 truncate text-sm font-medium @2xl/list:col-start-2" title={item.customer.full_name}>{item.customer.full_name}</span>
                        <span className="col-start-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 @2xl/list:contents">
                          <span className="@2xl/list:col-start-3"><ReservationStatusBadge status={item.status} finished={item.is_finished} /></span>
                          <span className="@2xl/list:col-start-4"><PaymentStatusText status={item.payment_status} /></span>
                          {/* En el celular solo si falta cobrar, con su etiqueta; en la tabla siempre, bajo su título. */}
                          <span className={cn('text-sm tabular-nums @2xl/list:col-start-5 @2xl/list:block', owes ? 'font-medium' : 'hidden text-muted-foreground')}>
                            <span className="text-muted-foreground @2xl/list:sr-only">{t.reservation.balance} </span>
                            {formatMoney(item.balance)}
                          </span>
                        </span>
                        <ChevronRight aria-hidden="true" className="col-start-2 row-span-3 row-start-1 size-4 text-muted-foreground @2xl/list:col-start-6 @2xl/list:row-span-1" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </section>

        <section className="surface p-4">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
            <Clock3 aria-hidden="true" className="size-4 text-primary" />{t.home.freeSlots}
          </h2>
          {freeSlots.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.home.noFreeSlots}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {freeSlots.map((slot) => (
                <li key={slot.start_time}>
                  <Button asChild variant="outline" className="h-11 w-full justify-start tabular-nums md:h-8">
                    <Link
                      to={paths.reservationNew(slot.date, slot.start_time)} state={{ returnTo: '/' }}
                      aria-label={t.home.freeSlotLabel(formatTime(slot.start_time), formatTime(slot.end_time))}
                    >
                      {formatClockRange(slot.start_time, slot.end_time)}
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
