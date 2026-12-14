// Formulario de reserva para crear o editar: horas escritas a mano, cliente, monto sugerido,
// adelanto y notas (SPEC-14, ADR-18). El monto sigue a la tarifa hasta que la usuaria lo edita.
import { UserRound } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { useAvailability, type ReservationDetail } from '@/entities/reservation'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { formatClockRange } from '@/shared/lib/dates'
import { suggestedPrice, toCents } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { useSaveReservation } from '../api/mutations'
import { schema, TIME_PATTERN, type FormValues } from '../model/form'
import {
  addMinutes,
  durationBetween,
  endsNextDay,
  FALLBACK_MINUTES,
  findConflict,
  onStep,
  takenOnDay,
} from '../model/time-options'
import { CustomerField } from './customer-field'
import { ExtraFields } from './extra-fields'
import { ReservationSummary } from './reservation-summary'
import { TimeFields } from './time-fields'

type Props = {
  initial?: ReservationDetail
  defaultDate: string
  defaultStart?: string
  onSaved: (id: number) => void
}

export function ReservationForm({ initial, defaultDate, defaultStart, onSaved }: Props) {
  const excludeId = initial?.id
  const save = useSaveReservation(excludeId)
  const [priceEdited, setPriceEdited] = useState(Boolean(initial))
  const firstStart = initial?.start_time ?? defaultStart ?? ''
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: initial?.date ?? defaultDate,
      start: firstStart,
      end: initial?.end_time ?? (firstStart ? addMinutes(firstStart, FALLBACK_MINUTES) : ''),
      customerMode: 'existing',
      customerId: initial?.customer.id ?? null,
      customerLabel: initial ? `${initial.customer.full_name} · ${initial.customer.phone}` : '',
      newName: '',
      newPhone: '',
      price: initial?.price ?? '',
      advanceAmount: '',
      advanceMethod: 'yape',
      notes: initial?.notes ?? '',
    },
  })

  const [date, start, end] = useWatch({ control: form.control, name: ['date', 'start', 'end'] })
  const duration = durationBetween(start, end)
  const availability = useAvailability(date)
  const data = availability.data?.date === date ? availability.data : undefined
  const rate = data?.hourly_rate
  const taken = useMemo(() => (data ? takenOnDay(data, excludeId) : []), [data, excludeId])
  const conflict = data && duration > 0 ? findConflict(data, date, start, duration, excludeId) : undefined

  // El monto sigue a la tarifa por la duracion elegida, salvo que se haya escrito a mano.
  useEffect(() => {
    if (priceEdited || !rate || duration <= 0) return
    form.setValue('price', suggestedPrice(rate, duration), { shouldValidate: true })
  }, [priceEdited, rate, duration, form])

  const revalidate = () => form.formState.isSubmitted
  const setStart = (time: string) => {
    // Al mover el inicio se conserva la duracion que ya tenia (o la de la cancha si no habia).
    const kept = durationBetween(form.getValues('start'), form.getValues('end'))
    form.setValue('start', time, { shouldValidate: revalidate() })
    if (TIME_PATTERN.test(time)) {
      const minutes = kept || (data?.default_duration_minutes ?? FALLBACK_MINUTES)
      form.setValue('end', addMinutes(time, minutes), { shouldValidate: revalidate() })
    }
  }

  const submit = form.handleSubmit((values) => {
    const minutes = durationBetween(values.start, values.end)
    if (data && data.date === values.date) {
      if (!onStep(values.start, data.slot_minutes)) {
        form.setError('start', { message: t.reservation.timeStep }, { shouldFocus: true })
        return
      }
      if (!onStep(values.end, data.slot_minutes)) {
        form.setError('end', { message: t.reservation.timeStep }, { shouldFocus: true })
        return
      }
      const clash = findConflict(data, values.date, values.start, minutes, excludeId)
      if (clash) {
        form.setError(
          'end',
          { message: t.reservation.conflict(formatClockRange(clash.start_time, clash.end_time), clash.customer_name) },
          { shouldFocus: true },
        )
        return
      }
    }
    const phone = values.newPhone.replace(/[\s-]/g, '')
    // Un adelanto vacio o de 0 no se registra como pago.
    const advance = values.advanceAmount && toCents(values.advanceAmount) > 0 ? values.advanceAmount : ''
    save.mutate(
      {
        customer:
          values.customerMode === 'new'
            ? { new: { full_name: values.newName.trim(), phone } }
            : { id: values.customerId ?? 0 },
        date: values.date,
        start_time: values.start,
        duration_minutes: minutes,
        price: values.price.trim(),
        notes: values.notes.trim() || null,
        initial_payment: !initial && advance ? { amount: advance, method: values.advanceMethod } : undefined,
      },
      {
        onSuccess: (saved) => {
          toast.success(initial ? t.reservation.updated : t.reservation.created)
          onSaved(saved.id)
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'PHONE_TAKEN') {
            const id = Number(error.details.customer_id)
            form.setValue('customerMode', 'existing')
            form.setValue('customerId', Number.isFinite(id) && id > 0 ? id : null)
            form.setValue('customerLabel', t.customer.existingWithPhone(phone))
            toast.info(t.customer.phoneTaken)
            return
          }
          if (error instanceof ApiError && error.code === 'SLOT_TAKEN') void availability.refetch()
          toast.error(errorMessage(error))
        },
      },
    )
  })

  return (
    <form onSubmit={submit} noValidate className="grid max-w-[70rem] min-w-0 items-start gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] @4xl:grid-rows-[auto_1fr]">
      <div className="grid min-w-0 gap-4 @4xl:row-span-2">
        <TimeFields
          form={form}
          loading={availability.isFetching && !data}
          failed={availability.isError}
          onRetry={() => void availability.refetch()}
          duration={duration}
          nextDay={endsNextDay(start, end)}
          conflict={conflict}
          taken={taken}
          onDate={(value) => form.setValue('date', value, { shouldValidate: true })}
          onStart={setStart}
          onEnd={(value) => form.setValue('end', value, { shouldValidate: revalidate() })}
        />
        <section className="field-section space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold"><UserRound className="size-4 text-primary" aria-hidden="true" />{t.customer.label}</h2>
          <CustomerField form={form} />
        </section>
        <ExtraFields
          form={form}
          isNew={!initial}
          suggested={rate && duration > 0 ? suggestedPrice(rate, duration) : null}
          priceEdited={priceEdited}
          onPriceEdited={setPriceEdited}
        />
      </div>
      <ReservationSummary control={form.control} paid={initial?.paid_amount} />
      <div className="surface sticky bottom-0 z-10 flex justify-end p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-3 @4xl:static @4xl:col-start-2 @4xl:row-start-2">
        <Button type="submit" className="h-11 w-full px-5 sm:w-auto md:h-8" disabled={save.isPending}>
          {save.isPending ? t.reservation.saving : initial ? t.reservation.saveChanges : t.reservation.save}
        </Button>
      </div>
    </form>
  )
}
