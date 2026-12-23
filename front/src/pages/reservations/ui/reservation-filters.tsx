// Filtros de Alquileres vinculados con la URL, en una fila en pantallas amplias (SPEC-14).
// Las fechas y "Ver todo" solo se muestran a S y A; el trabajador ve solo hoy (BE-29).
// La barra y el buscador son los mismos de Clientes (`shared/ui/filter-bar.tsx`).
import { ListFilter } from 'lucide-react'
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { FilterBar, SearchFilter } from '@/shared/ui/filter-bar'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'

export type FilterValues = { from: string; to: string; all: boolean; status: string; payment: string; q: string }

type Props = {
  values: FilterValues
  showDates: boolean
  onChange: (changes: Partial<FilterValues>) => void
  onReset?: () => void
}

// Dos por fila en el celular; ancho fijo cuando todo entra en una fila.
const HALF = 'basis-[calc(50%-0.375rem)]'
const selectClass = 'w-full [&_select]:h-11 md:[&_select]:h-8'

export function ReservationFilters({ values, showDates, onChange, onReset }: Props) {
  // En el celular, estado, pago y buscador se abren con "Filtros".
  const [showMore, setShowMore] = useState(false)
  const more = showMore ? 'flex' : 'hidden sm:flex'
  return (
    <FilterBar onReset={onReset}>
      {showDates && (
        <>
          <FormField id="filter-from" label={t.reservation.from} className={cn(HALF, '@3xl:basis-36')}>
            <Input id="filter-from" type="date" className="h-11 md:h-8" value={values.from} onChange={(e) => onChange({ from: e.target.value })} />
          </FormField>
          <FormField id="filter-to" label={t.reservation.to} className={cn(HALF, '@3xl:basis-36')}>
            <Input id="filter-to" type="date" className="h-11 md:h-8" value={values.to} onChange={(e) => onChange({ to: e.target.value })} />
          </FormField>
          <Button
            type="button" variant={values.all ? 'secondary' : 'outline'} className="h-11 md:h-8"
            aria-pressed={values.all} onClick={() => onChange({ all: !values.all })}
          >
            {t.reservation.allDates}
          </Button>
        </>
      )}
      <Button
        type="button" variant="outline" className="h-11 sm:hidden"
        aria-expanded={showMore} aria-controls="filter-status filter-payment filter-q" onClick={() => setShowMore((open) => !open)}
      >
        <ListFilter aria-hidden="true" />{t.reservation.filters}
      </Button>
      <FormField id="filter-status" label={t.reservation.statusFilter} className={cn(more, HALF, '@3xl:basis-32')}>
        <NativeSelect id="filter-status" className={selectClass} value={values.status} onChange={(e) => onChange({ status: e.target.value })}>
          {Object.entries(t.reservation.statusFilterOptions).map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
        </NativeSelect>
      </FormField>
      <FormField id="filter-payment" label={t.reservation.paymentFilter} className={cn(more, HALF, '@3xl:basis-32')}>
        <NativeSelect id="filter-payment" className={selectClass} value={values.payment} onChange={(e) => onChange({ payment: e.target.value })}>
          <NativeSelectOption value="">{t.reservation.allPayments}</NativeSelectOption>
          {Object.entries(t.reservation.paymentStatus).map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
        </NativeSelect>
      </FormField>
      <SearchFilter
        key={values.q} id="filter-q" label={t.reservation.search} value={values.q}
        className={showMore ? 'block' : 'hidden sm:block'} onSubmit={(q) => onChange({ q })}
      />
    </FilterBar>
  )
}
