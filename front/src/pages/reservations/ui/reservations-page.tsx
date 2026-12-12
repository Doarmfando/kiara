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

export function ReservationsPage() {
  const [params, setParams] = useSearchParams()
  const session = useSession()
  const location = useLocation()
  const today = todayLima()
  const values: FilterValues = {
    from: params.get('from') ?? today,
    to: params.get('to') ?? '',
    status: params.get('status') ?? 'active',
    payment: params.get('payment') ?? '',
    q: params.get('q') ?? '',
  }
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filters: Filters = {
    date_from: values.from || undefined,
    date_to: values.to || undefined,
    status: STATUSES.find((s) => s === values.status) ?? 'active',
    payment_status: PAYMENTS.find((p) => p === values.payment),
    q: values.q || undefined,
    page,
  }
  const list = useReservations(filters)
  const filtered = values.status !== 'active' || Boolean(values.payment || values.q)
  const changed = filtered || Boolean(values.to) || values.from !== today
  const returnTo = location.pathname + location.search
  const reset = () => {
    const next = new URLSearchParams(params)
    for (const key of ['from', 'to', 'status', 'payment', 'q', 'page']) next.delete(key)
    setParams(next, { replace: true })
  }
  const canReport = session.data?.role === 'superadmin' || session.data?.role === 'admin'

  const update = (changes: Partial<FilterValues> & { page?: number }) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries({ ...changes, page: changes.page ?? 1 })) {
      if ((value === '' && key !== 'from') || value === undefined || (key === 'page' && value === 1)) next.delete(key)
      else next.set(key, String(value))
    }
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t.reservation.listTitle} actions={
        <>
          {canReport && <ReportDownload />}
          <Button asChild className="h-11 px-4">
            <Link to={ROUTES.reservationNew} state={{ returnTo }}><Plus aria-hidden="true" />{t.reservation.newAction}</Link>
          </Button>
        </>
      } />

      <ReservationFilters values={values} onChange={update} onReset={changed ? reset : undefined} />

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
              <Button variant="outline" className="h-11 md:h-9" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
                {t.reservation.previous}
              </Button>
              <span className="text-sm text-muted-foreground">{t.reservation.pageOf(page, list.data.total_pages)}</span>
              <Button
                variant="outline"
                className="h-11 md:h-9"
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
