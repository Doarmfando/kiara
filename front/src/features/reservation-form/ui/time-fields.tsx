// Fecha, hora de inicio y hora de fin escritas a mano en 12 horas, con lo ya reservado ese dia
// (SPEC-14, ADR-18).
import { CalendarDays } from 'lucide-react'
import { useWatch, type UseFormReturn } from 'react-hook-form'
import type { DayReservation } from '@/entities/reservation'
import { t } from '@/shared/i18n'
import { formatClockRange } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Skeleton } from '@/shared/ui/skeleton'
import { TimeInput } from '@/shared/ui/time-input'
import type { FormValues } from '../model/form'

type Props = {
  form: UseFormReturn<FormValues>
  loading: boolean
  failed: boolean
  onRetry: () => void
  duration: number
  nextDay: boolean
  conflict?: DayReservation
  taken: DayReservation[]
  onDate: (date: string) => void
  onStart: (time: string) => void
  onEnd: (time: string) => void
}

export function TimeFields(props: Props) {
  const { form, conflict, taken } = props
  const { errors } = form.formState
  const [date, start, end] = useWatch({ control: form.control, name: ['date', 'start', 'end'] })
  const endError =
    errors.end?.message ??
    (conflict ? t.reservation.conflict(formatClockRange(conflict.start_time, conflict.end_time), conflict.customer_name) : undefined)
  const endHint = props.duration > 0 ? t.reservation.endHint(props.duration, props.nextDay) : undefined

  return (
    <section className="field-section flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-base font-semibold"><CalendarDays className="size-4 text-primary" aria-hidden="true" />{t.reservation.schedule}</h2>
      <div className="grid gap-4 @xl:grid-cols-2">
        <FormField id="date" label={t.reservation.date} error={errors.date?.message} className="@xl:col-span-2 @xl:w-[calc(50%-0.5rem)]">
          <Input
            {...fieldA11y('date', errors.date?.message)}
            type="date"
            className="h-11 md:h-8"
            value={date}
            onChange={(event) => props.onDate(event.target.value)}
          />
        </FormField>
        <FormField id="start" label={t.reservation.startTime} error={errors.start?.message}>
          <TimeInput
            {...fieldA11y('start', errors.start?.message)}
            label={t.reservation.startTime}
            className="h-11 md:h-8"
            value={start}
            onValueChange={props.onStart}
          />
        </FormField>
        <FormField id="end" label={t.reservation.endTime} error={endError} hint={endHint}>
          <TimeInput
            {...fieldA11y('end', endError, endHint)}
            label={t.reservation.endTime}
            className="h-11 md:h-8"
            value={end}
            onValueChange={props.onEnd}
          />
        </FormField>
      </div>

      {props.loading ? (
        <Skeleton className="h-5 w-48" />
      ) : props.failed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-warning">
          {t.reservation.availabilityError}
          <Button type="button" variant="outline" className="h-11 md:h-8" onClick={props.onRetry}>{t.system.retry}</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-medium">{t.reservation.takenTitle}</p>
          {taken.length === 0 ? (
            <p className="text-muted-foreground">{t.reservation.takenEmpty}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {taken.map((reservation) => (
                <li key={reservation.id} className="rounded-md border px-2 py-1">
                  <span className="tabular-nums">{formatClockRange(reservation.start_time, reservation.end_time)}</span>
                  <span className="text-muted-foreground"> · {reservation.customer_name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
