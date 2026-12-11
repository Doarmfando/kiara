// Alquileres: listado con filtros en la URL, nueva reserva y reporte para S y A (SPEC-14, SPEC-16).
import { Link, useSearchParams } from 'react-router'
import { useReservations, type ReservationFilters as Filters } from '@/entities/reservation'
import { useSession } from '@/entities/session'
import { ReportDownload } from '@/features/report-download'
import { t } from '@/shared/i18n'
import { ROUTES } from '@/shared/config/routes'
import { todayLima } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { ReservationFilters, type FilterValues } from './reservation-filters'
import { ReservationList } from './reservation-list'

const STATUSES = ['active', 'cancelled', 'all'] as const
const PAYMENTS = ['pending', 'partial', 'paid'] as const

export function ReservationsPage() {
  const [params, setParams] = useSearchParams()
  const session = useSession()
  const values: FilterValues = {
    from: params.get('from') ?? todayLima(),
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
  const canReport = session.data?.role === 'superadmin' || session.data?.role === 'admin'

  const update = (changes: Partial<FilterValues> & { page?: number }) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries({ ...changes, page: changes.page ?? 1 })) {
      if (value === '' || value === undefined || (key === 'page' && value === 1)) next.delete(key)
      else next.set(key, String(value))
    }
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t.reservation.listTitle}</h1>
        <div className="flex flex-wrap gap-2">
          {canReport && <ReportDownload />}
          <Button asChild className="h-11 md:h-9">
            <Link to={ROUTES.reservationNew}>{t.reservation.newAction}</Link>
          </Button>
        </div>
      </header>

      <ReservationFilters key={values.q} values={values} onChange={update} />

      {list.isPending ? (
        <LoadingBlock />
      ) : list.isError ? (
        <ErrorBlock error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <EmptyBlock text={t.reservation.empty} />
      ) : (
        <>
          <ReservationList items={list.data.items} />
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
