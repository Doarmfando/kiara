// Nueva reserva. Acepta ?date=&start= para venir desde un horario libre de Inicio (SPEC-14).
import { useNavigate, useSearchParams } from 'react-router'
import { ReservationForm } from '@/features/reservation-form'
import { t } from '@/shared/i18n'
import { paths } from '@/shared/config/routes'
import { todayLima } from '@/shared/lib/dates'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^\d{2}:\d{2}$/

export function ReservationNewPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const date = params.get('date') ?? ''
  const start = params.get('start') ?? ''

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-semibold">{t.reservation.newTitle}</h1>
      <ReservationForm
        defaultDate={DATE.test(date) ? date : todayLima()}
        defaultStart={TIME.test(start) ? start : undefined}
        onSaved={(id) => navigate(paths.reservation(id), { replace: true })}
      />
    </div>
  )
}
