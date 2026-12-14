// Alquileres: listado con filtros en la URL, nueva reserva y reporte para S y A (SPEC-14, SPEC-16).
import { CalendarDays, Plus, Search } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useReservations, type ReservationFilters as Filters } from '@/entities/reservation'
import { useSession } from '@/entities/session'
import { ReportDownload } from '@/features/report-download'
import { t } from '@/shared/i18n'
import { ROUTES } from '@/shared/config/routes'
import { todayLima } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { ReservationFilters, type FilterValues } from './reservation-filters'
import { ReservationList } from './reservation-list'

const STATUSES = ['active', 'cancelled', 'all'] as const
const PAYMENTS = ['pending', 'partial', 'paid'] as const

const FILTER_KEYS = ['from', 'to', 'all', 'status', 'payment', 'q', 'page']

export function ReservationsPage() {
  const [params, setParams] = useSearchParams()
  const session = useSession()
  const location = useLocation()
  const today = todayLima()
  const manager = session.data?.role === 'superadmin' || session.data?.role === 'admin'
  // S y A eligen fechas o "Ver todo"; el trabajador ve solo hoy y la API lo exige igual (BE-29).
  const all = manager && params.get('all') === '1'
  const values: FilterValues = {
    from: all ? '' : manager ? (params.get('from') ?? today) : today,
    to: all || !manager ? '' : (params.get('to') ?? ''),
    all,
    status: params.get('status') ?? 'active',
    payment: params.get('payment') ?? '',
    q: params.get('q') ?? '',
  }
  const page = Math.max(1, Number(params.get('page')) || 1)
  const dates: Filters = all
    ? { all_dates: true }
    : manager
      ? { date_from: values.from || undefined, date_to: values.to || undefined }
      : { date_from: today, date_to: today }
  const filters: Filters = {
    ...dates,
    status: STATUSES.find((s) => s === values.status) ?? 'active',
    payment_status: PAYMENTS.find((p) => p === values.payment),
    q: values.q || undefined,
    page,
  }
  const list = useReservations(filters)
  const filtered = values.status !== 'active' || Boolean(values.payment || values.q)
  const changed = filtered || all || Boolean(values.to) || values.from !== today
  const returnTo = location.pathname + location.search
  const reset = () => {
    const next = new URLSearchParams(params)
    for (const key of FILTER_KEYS) next.delete(key)
    setParams(next, { replace: true })
  }

  const update = (changes: Partial<FilterValues> & { page?: number }) => {
    const next = new URLSearchParams(params)
    const { all: wantAll, ...rest } = changes
    if (wantAll !== undefined) {
      next.delete('from')
      next.delete('to')
      if (wantAll) next.set('all', '1')
      else next.delete('all')
    }
    // Escribir una fecha deja de lado "Ver todo".
    if ('from' in rest || 'to' in rest) next.delete('all')
    for (const [key, value] of Object.entries({ ...rest, page: changes.page ?? 1 })) {
      if ((value === '' && key !== 'from') || value === undefined || (key === 'page' && value === 1)) next.delete(key)
      else next.set(key, String(value))
    }
    // Sin ninguna fecha vuelve a "desde hoy".
    if (next.get('from') === '' && !next.get('to')) next.delete('from')
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.reservation.listTitle} description={manager ? undefined : t.reservation.todayOnly} actions={
        <>
          {manager && <ReportDownload />}
          <Button asChild className="h-11 md:h-8">
            <Link to={ROUTES.reservationNew} state={{ returnTo }}><Plus aria-hidden="true" />{t.reservation.newAction}</Link>
          </Button>
        </>
      } />

      <ReservationFilters values={values} showDates={manager} onChange={update} onReset={changed ? reset : undefined} />

      {list.isPending ? (
        <LoadingBlock />
      ) : list.isError ? (
        <ErrorBlock error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <EmptyBlock
          title={filtered ? t.reservation.filteredTitle : t.reservation.emptyTitle}
          text={filtered ? t.reservation.filteredEmpty : t.reservation.empty}
          icon={filtered ? Search : CalendarDays}
          action={filtered && <Button variant="outline" onClick={reset}>{t.reservation.clearFilters}</Button>}
        />
      ) : (
        <>
          <ReservationList items={list.data.items} returnTo={returnTo} />
          {list.data.total_pages > 1 && (
            <nav className="flex items-center justify-between gap-3" aria-label={t.reservation.pageOf(page, list.data.total_pages)}>
              <Button variant="outline" className="h-11 md:h-8" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
                {t.reservation.previous}
              </Button>
              <span className="text-sm text-muted-foreground">{t.reservation.pageOf(page, list.data.total_pages)}</span>
              <Button
                variant="outline"
                className="h-11 md:h-8"
                disabled={page >= list.data.total_pages}
                onClick={() => update({ page: page + 1 })}
              >
                {t.reservation.next}
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
