// Detalle de una reserva: datos, estado de pago, pagos, registrar pago, editar y anular (SPEC-14).
import { Link, useParams } from 'react-router'
import { PaymentStatusText, useReservation } from '@/entities/reservation'
import { useSession } from '@/entities/session'
import { AddPaymentForm } from '@/features/payments'
import { CancelReservation } from '@/features/reservation-cancel'
import { t } from '@/shared/i18n'
import { paths, ROUTES } from '@/shared/config/routes'
import { formatLongDate } from '@/shared/lib/dates'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { PaymentList } from './payment-list'

export function ReservationDetailPage() {
  const id = Number(useParams().id)
  const reservation = useReservation(id)
  const session = useSession()

  if (reservation.isPending) return <LoadingBlock />
  if (reservation.isError) return <ErrorBlock error={reservation.error} onRetry={() => reservation.refetch()} />

  const data = reservation.data
  const role = session.data?.role
  const isManager = role === 'superadmin' || role === 'admin'
  const active = data.status === 'active'
  // El trabajador solo anula sin pagos (DA-07); el backend lo decide igual.
  const canCancel = active && (isManager || data.paid_amount === '0.00')

  const facts = [
    { label: t.reservation.date, value: formatLongDate(data.date) },
    { label: t.reservation.columns.time, value: `${data.start_time} - ${data.end_time} (${t.reservation.duration(data.duration_minutes)})` },
    { label: t.customer.phone, value: data.customer.phone },
    { label: t.reservation.price, value: formatMoney(data.price) },
    { label: t.reservation.paid, value: formatMoney(data.paid_amount) },
    { label: t.reservation.balance, value: formatMoney(data.balance) },
    { label: t.reservation.createdBy, value: data.created_by.full_name },
  ]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold break-words">{data.customer.full_name}</h1>
          <p className="flex flex-wrap gap-x-3 text-muted-foreground">
            <span>{t.reservation.status[data.status]}</span>
            <PaymentStatusText status={data.payment_status} />
            {data.is_finished && <span>{t.reservation.finished}</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="h-11 md:h-9">
            <Link to={ROUTES.reservations}>{t.reservation.back}</Link>
          </Button>
          {active && (
            <Button asChild variant="outline" className="h-11 md:h-9">
              <Link to={paths.reservationEdit(data.id)}>{t.reservation.edit}</Link>
            </Button>
          )}
          {canCancel && <CancelReservation reservationId={data.id} />}
        </div>
      </header>

      <div className="grid gap-8 md:grid-cols-[1fr_22rem]">
        <section className="flex flex-col gap-4">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col">
                <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                <dd className="tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {data.notes && (
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">{t.reservation.notes}</span>
              <p className="break-words whitespace-pre-line">{data.notes}</p>
            </div>
          )}
          {!active && (
            <p role="status" className="rounded-lg border p-3">
              {`${t.reservation.cancelReason}: ${data.cancel_reason ?? ''}`}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{t.payment.title}</h2>
          <PaymentList reservationId={data.id} payments={data.payments} canVoid={isManager} />
          {active && data.balance !== '0.00' && <AddPaymentForm reservation={data} />}
          {active && data.balance === '0.00' && <p className="text-sm text-muted-foreground">{t.payment.fullyPaid}</p>}
        </section>
      </div>
    </div>
  )
}
