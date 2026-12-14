// Alta de reserva con retorno a Inicio o al listado de origen.
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ReservationForm } from '@/features/reservation-form'
import { t } from '@/shared/i18n'
import { paths, reservationOrigin } from '@/shared/config/routes'
import { todayLima } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^\d{2}:\d{2}$/

export function ReservationNewPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const returnTo = reservationOrigin(state)
  const date = params.get('date') ?? ''
  const start = params.get('start') ?? ''

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.reservation.newTitle} actions={
        <Button asChild variant="outline" className="h-11 md:h-8 text-muted-foreground">
          <Link to={returnTo}><ArrowLeft aria-hidden="true" />{t.reservation.back}</Link>
        </Button>
      } />
      <ReservationForm
        defaultDate={DATE.test(date) ? date : todayLima()}
        defaultStart={TIME.test(start) ? start : undefined}
        onSaved={(id) => navigate(paths.reservation(id), { replace: true, state: { returnTo } })}
      />
    </div>
  )
}
