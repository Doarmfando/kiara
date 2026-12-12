// Fecha, hora de inicio (solo bloques libres u "Otra hora") y hora de fin (SPEC-14 pasos 1 a 3).
import { CalendarDays } from 'lucide-react'
import { useWatch, type UseFormReturn } from 'react-hook-form'
import { t } from '@/shared/i18n'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Skeleton } from '@/shared/ui/skeleton'
import type { FormValues } from '../model/form'
import { OTHER, type EndOption, type StartOption } from '../model/time-options'

const SELECT = 'w-full [&_select]:h-11 [&_select]:tabular-nums'

type Props = {
  form: UseFormReturn<FormValues>
  loading: boolean
  failed: boolean
  onRetry: () => void
  journey: StartOption[]
  anyTime: StartOption[]
  ends: EndOption[]
  onDate: (date: string) => void
  onStart: (value: string) => void
  onOtherTime: (time: string) => void
  onDuration: (minutes: number) => void
}

export function TimeFields(props: Props) {
  const { form, loading, journey, anyTime, ends } = props
  const { errors } = form.formState
  const [date, start, otherTime, duration] = useWatch({
    control: form.control,
    name: ['date', 'start', 'otherTime', 'duration'],
  })

  return (
    <section className="field-section flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-base font-semibold"><CalendarDays className="size-4 text-primary" aria-hidden="true" />{t.reservation.schedule}</h2>
      <FormField id="date" label={t.reservation.date} error={errors.date?.message}>
        <Input
          {...fieldA11y('date', errors.date?.message)}
          type="date"
          className="h-11"
          value={date}
          onChange={(event) => props.onDate(event.target.value)}
        />
      </FormField>

      {loading ? (
        <Skeleton className="h-11 w-full" />
      ) : props.failed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-pending-surface px-3 py-2 text-sm text-pending-ink">
          {t.reservation.availabilityError}
          <Button type="button" variant="outline" className="h-11" onClick={props.onRetry}>{t.system.retry}</Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-4">
            <FormField
              id="start"
              label={t.reservation.startTime}
              error={errors.start?.message}
              hint={date && journey.length === 0 ? t.reservation.noFreeSlots : undefined}
            >
              <NativeSelect
                {...fieldA11y(
                  'start',
                  errors.start?.message,
                  date && journey.length === 0 ? t.reservation.noFreeSlots : undefined,
                )}
                className={SELECT}
                value={start}
                onChange={(event) => props.onStart(event.target.value)}
              >
                <NativeSelectOption value="">{t.reservation.chooseStart}</NativeSelectOption>
                {journey.map((option) => (
                  <NativeSelectOption key={option.value} value={option.value}>
                    {option.label}
                  </NativeSelectOption>
                ))}
                <NativeSelectOption value={OTHER}>{t.reservation.otherTime}</NativeSelectOption>
              </NativeSelect>
            </FormField>
            {start === OTHER && (
              <FormField id="other-time" label={t.reservation.otherTimeLabel} error={errors.otherTime?.message}>
                <NativeSelect
                  {...fieldA11y('other-time', errors.otherTime?.message)}
                  className={SELECT}
                  value={otherTime}
                  onChange={(event) => props.onOtherTime(event.target.value)}
                >
                  <NativeSelectOption value="">{t.reservation.chooseStart}</NativeSelectOption>
                  {anyTime.map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </FormField>
            )}
          </div>

          <FormField id="end" label={t.reservation.endTime} error={errors.duration?.message} hint={ends.length ? undefined : t.reservation.timeUnavailable}>
            <NativeSelect
              {...fieldA11y('end', errors.duration?.message, ends.length ? undefined : t.reservation.timeUnavailable)}
              className={SELECT}
              disabled={ends.length === 0}
              value={String(duration || '')}
              onChange={(event) => props.onDuration(Number(event.target.value))}
            >
              {ends.length === 0 && <NativeSelectOption value="">-</NativeSelectOption>}
              {ends.map((option) => (
                <NativeSelectOption key={option.minutes} value={String(option.minutes)}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </FormField>
        </div>
      )}
    </section>
  )
}
