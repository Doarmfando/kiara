// Formulario de reserva para crear o editar: horario libre, cliente, monto sugerido, adelanto y
// notas (SPEC-14). El monto se recalcula con la tarifa hasta que la usuaria lo edita a mano.
import { UserRound } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { useAvailability, type ReservationDetail } from '@/entities/reservation'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { suggestedPrice } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { useSaveReservation } from '../api/mutations'
import { schema, startOf, type FormValues } from '../model/form'
import { anyTimeOptions, endOptions, journeyStartOptions, OTHER, type StartOption } from '../model/time-options'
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
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: initial?.date ?? defaultDate,
      start: '',
      otherTime: '',
      duration: initial?.duration_minutes ?? 0,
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

  const [date, start, otherTime, duration] = useWatch({
    control: form.control,
    name: ['date', 'start', 'otherTime', 'duration'],
  })
  const availability = useAvailability(date)
  const data = availability.data
  const journey = useMemo(() => (data ? journeyStartOptions(data, excludeId) : []), [data, excludeId])
  const anyTime = useMemo(() => (data ? anyTimeOptions(data, excludeId) : []), [data, excludeId])
  const current: StartOption | undefined =
    start === OTHER ? anyTime.find((o) => o.value === otherTime) : journey.find((o) => o.value === start)
  const ends = current && data ? endOptions(current.time, current.maxFree, data.slot_minutes) : []
  const rate = data?.hourly_rate ?? '0'

  const setDuration = (minutes: number, keepPrice = priceEdited) => {
    form.setValue('duration', minutes, { shouldValidate: minutes > 0 })
    if (!keepPrice && minutes > 0) form.setValue('price', suggestedPrice(rate, minutes), { shouldValidate: true })
  }
  const pickStart = (option: StartOption | undefined) => {
    if (!option || !data) return setDuration(0)
    const wanted = initial && duration ? duration : data.default_duration_minutes
    setDuration(Math.min(wanted, option.maxFree - (option.maxFree % data.slot_minutes)))
  }

  // Al llegar la disponibilidad por primera vez, elige la hora pedida (?start o la reserva editada).
  const resolved = useRef(false)
  useEffect(() => {
    if (!data || resolved.current || data.date !== form.getValues('date')) return
    resolved.current = true
    const wanted = initial ? initial.start_time : defaultStart
    if (!wanted) return
    const slot = journey.find((o) => o.date === (initial?.date ?? data.date) && o.time === wanted)
    const other = anyTime.find((o) => o.time === wanted)
    if (slot) form.setValue('start', slot.value)
    else if (other) {
      form.setValue('start', OTHER)
      form.setValue('otherTime', other.value)
    } else toast.warning(t.reservation.startTaken)
    const option = slot ?? other
    if (!initial && option) {
      const minutes = Math.min(data.default_duration_minutes, option.maxFree - (option.maxFree % data.slot_minutes))
      form.setValue('duration', minutes)
      form.setValue('price', suggestedPrice(data.hourly_rate, minutes))
    }
  }, [data, journey, anyTime, initial, defaultStart, form])

  const submit = form.handleSubmit((values) => {
    const when = startOf(values)
    if (!when) return
    const phone = values.newPhone.replace(/[\s-]/g, '')
    save.mutate(
      {
        customer:
          values.customerMode === 'new'
            ? { new: { full_name: values.newName.trim(), phone } }
            : { id: values.customerId ?? 0 },
        date: when.date,
        start_time: when.time,
        duration_minutes: values.duration,
        price: values.price.trim(),
        notes: values.notes.trim() || null,
        initial_payment:
          !initial && values.advanceAmount
            ? { amount: values.advanceAmount, method: values.advanceMethod }
            : undefined,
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
    <form onSubmit={submit} noValidate className="grid max-w-[70rem] min-w-0 items-start gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] @4xl:grid-rows-[auto_1fr] @4xl:gap-4">
      <div className="grid min-w-0 gap-4 @4xl:row-span-2">
        <TimeFields
          form={form}
          loading={availability.isFetching && !data}
          failed={availability.isError}
          onRetry={() => void availability.refetch()}
          journey={journey}
          anyTime={anyTime}
          ends={ends}
          onDate={(date) => {
            form.setValue('date', date, { shouldValidate: true })
            form.setValue('start', '')
            form.setValue('otherTime', '')
            setDuration(0)
          }}
          onStart={(value) => {
            form.setValue('start', value, { shouldValidate: true })
            form.setValue('otherTime', '')
            pickStart(journey.find((o) => o.value === value))
          }}
          onOtherTime={(time) => {
            form.setValue('otherTime', time, { shouldValidate: true })
            pickStart(anyTime.find((o) => o.value === time))
          }}
          onDuration={(minutes) => setDuration(minutes)}
        />
        <section className="field-section space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold"><UserRound className="size-4 text-primary" aria-hidden="true" />{t.customer.label}</h2>
          <CustomerField form={form} />
        </section>
        <ExtraFields
          form={form}
          isNew={!initial}
          suggested={duration > 0 ? suggestedPrice(rate, duration) : null}
          priceEdited={priceEdited}
          onPriceEdited={setPriceEdited}
        />
      </div>
      <ReservationSummary control={form.control} start={current} end={ends.find((option) => option.minutes === duration)?.label} paid={initial?.paid_amount} />
      <div className="surface sticky bottom-0 z-10 flex justify-end p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-3 @4xl:static @4xl:col-start-2 @4xl:row-start-2">
        <Button type="submit" className="h-11 w-full px-5 sm:w-auto" disabled={save.isPending}>
          {save.isPending ? t.reservation.saving : initial ? t.reservation.saveChanges : t.reservation.save}
        </Button>
      </div>
    </form>
  )
}
