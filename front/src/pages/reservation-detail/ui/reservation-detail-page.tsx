// Detalle adaptable: datos operativos, resumen financiero y pagos existentes.
import { ArrowLeft, CalendarDays, History, Pencil } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { ReservationStatusBadge, useReservation } from '@/entities/reservation'
import { useSession } from '@/entities/session'
import { CancelReservation } from '@/features/reservation-cancel'
import { ShareReservationDialog } from '@/features/share-reservation'
import { paths, reservationOrigin } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { formatLongDate, formatTimeRange } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { PaymentList } from './payment-list'
import { ReservationFinance } from './reservation-finance'

export function ReservationDetailPage() {
  const id = Number(useParams().id)
  const location = useLocation()
  const reservation = useReservation(id)
  const session = useSession()

  if (reservation.isPending) return <LoadingBlock />
  if (reservation.isError) return <ErrorBlock error={reservation.error} onRetry={() => reservation.refetch()} />

  const data = reservation.data
  const returnTo = reservationOrigin(location.state)
  const role = session.data?.role
  const isManager = role === 'superadmin' || role === 'admin'
  const active = data.status === 'active'
  const canCancel = active && (isManager || data.paid_amount === '0.00')
  const date = formatLongDate(data.date)
  const time = formatTimeRange(data.start_time, data.end_time, data.date, data.ends_at)
  const facts = [
    { label: t.reservation.date, value: date },
    { label: t.customer.contact, value: data.customer.phone },
    { label: t.reservation.columns.time, value: time },
    { label: t.reservation.durationLabel, value: t.reservation.duration(data.duration_minutes) },
    { label: t.reservation.createdBy, value: data.created_by.full_name },
  ]

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader title={data.customer.full_name} actions={
        <>
          <Button asChild variant="ghost" className="h-11 text-muted-foreground">
            <Link to={returnTo}><ArrowLeft aria-hidden="true" />{t.reservation.back}</Link>
          </Button>
          <ReservationStatusBadge status={data.status} finished={data.is_finished} />
          {active && <Button asChild variant="outline" className="h-11">
            <Link to={paths.reservationEdit(data.id)} state={{ returnTo }}><Pencil aria-hidden="true" />{t.reservation.edit}</Link>
          </Button>}
        </>
      } />
      <div className="grid min-w-0 items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(19rem,0.82fr)] @4xl:gap-5">
        <aside className="@4xl:col-start-2 @4xl:row-start-1" aria-label={t.payment.summary}>
          <ReservationFinance data={data} />
        </aside>
        <div className="grid min-w-0 gap-4 @4xl:col-start-1 @4xl:row-start-1">
          <section className="surface p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <CalendarDays aria-hidden="true" className="size-4 text-primary" />{t.reservation.tracking}
              </h2>
              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                {canCancel && <CancelReservation reservationId={data.id} target={`${data.customer.full_name} · ${date} · ${time}`} />}
                <ShareReservationDialog reservation={data} />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              {facts.map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 break-words text-sm font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            {data.notes && (
              <div className="mt-4 border-t pt-3">
                <p className="text-xs font-medium text-muted-foreground">{t.reservation.notes}</p>
                <p className="mt-1 text-sm break-words whitespace-pre-line">{data.notes}</p>
              </div>
            )}
            {!active && <div role="status" className="mt-4 rounded-lg bg-muted p-3 text-sm">
              <p className="font-medium">{t.reservation.cancelReason}</p>
              <p className="mt-1 break-words text-muted-foreground">{data.cancel_reason}</p>
            </div>}
          </section>

          <section className="surface">
            <h2 className="flex items-center gap-2 border-b px-4 py-4 text-base font-semibold sm:px-5">
              <History aria-hidden="true" className="size-4 text-primary" />{t.payment.history}
            </h2>
            <PaymentList reservationId={data.id} payments={data.payments} canVoid={isManager} />
          </section>
        </div>
      </div>
    </div>
  )
}
