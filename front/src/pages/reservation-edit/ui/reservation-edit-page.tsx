// Editar o reprogramar una reserva activa (SPEC-14). Una anulada se muestra solo de lectura.
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useReservation } from '@/entities/reservation'
import { ReservationForm } from '@/features/reservation-form'
import { t } from '@/shared/i18n'
import { paths, reservationOrigin } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'

export function ReservationEditPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const returnTo = reservationOrigin(useLocation().state)
  const reservation = useReservation(id)

  if (reservation.isPending) return <LoadingBlock />
  if (reservation.isError) return <ErrorBlock error={reservation.error} onRetry={() => reservation.refetch()} />

  const data = reservation.data
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.reservation.editTitle} actions={
        <Button asChild variant="outline" className="h-11 md:h-8 text-muted-foreground">
          <Link to={paths.reservation(id)} state={{ returnTo }}><ArrowLeft aria-hidden="true" />{t.reservation.back}</Link>
        </Button>
      } />
      {data.status === 'cancelled' ? (
        <p role="status" className="text-muted-foreground">
          {t.reservation.cancelledNotice}
        </p>
      ) : (
        <ReservationForm
          key={data.id}
          initial={data}
          defaultDate={data.date}
          onSaved={(savedId) => navigate(paths.reservation(savedId), { replace: true, state: { returnTo } })}
        />
      )}
    </div>
  )
}
