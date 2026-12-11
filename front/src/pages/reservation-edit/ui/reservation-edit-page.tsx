// Editar o reprogramar una reserva activa (SPEC-14). Una anulada se muestra solo de lectura.
import { Link, useNavigate, useParams } from 'react-router'
import { useReservation } from '@/entities/reservation'
import { ReservationForm } from '@/features/reservation-form'
import { t } from '@/shared/i18n'
import { paths } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'

export function ReservationEditPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const reservation = useReservation(id)

  if (reservation.isPending) return <LoadingBlock />
  if (reservation.isError) return <ErrorBlock error={reservation.error} onRetry={() => reservation.refetch()} />

  const data = reservation.data
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t.reservation.editTitle}</h1>
        <Button asChild variant="outline" className="h-11 md:h-9">
          <Link to={paths.reservation(id)}>{t.reservation.back}</Link>
        </Button>
      </header>
      {data.status === 'cancelled' ? (
        <p role="status" className="text-muted-foreground">
          {t.reservation.cancelledNotice}
        </p>
      ) : (
        <ReservationForm
          key={data.id}
          initial={data}
          defaultDate={data.date}
          onSaved={(savedId) => navigate(paths.reservation(savedId), { replace: true })}
        />
      )}
    </div>
  )
}
