// Filtros de Alquileres vinculados con la URL, en una fila en pantallas amplias (SPEC-14).
// Las fechas y "Ver todo" solo se muestran a S y A; el trabajador ve solo hoy (BE-29).
// Todos los filtros son hijos directos de una sola fila que se parte sola si no entra; un grupo
// anidado de ancho automatico se partia por dentro (2026-12-13).
import { ListFilter, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { SearchInput } from '@/shared/ui/search-input'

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

function SearchFilter({ value, onSubmit }: { value: string; onSubmit: (query: string) => void }) {
  const [draft, setDraft] = useState(value)
  return (
    <form role="search" className="min-w-0" onSubmit={(event) => {
      event.preventDefault()
      onSubmit(draft.trim())
    }}>
      <FormField id="filter-q" label={t.reservation.search}>
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <SearchInput
              id="filter-q" className="h-11 md:h-8" value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={(event) => {
                if (event.relatedTarget?.closest('[data-clear-filters]')) return
                if (draft.trim() !== value) onSubmit(draft.trim())
              }}
            />
          </div>
          <Button type="submit" variant="outline" className="h-11 md:h-8">{t.reservation.searchAction}</Button>
        </div>
      </FormField>
    </form>
  )
}

export function ReservationFilters({ values, showDates, onChange, onReset }: Props) {
  // En el celular, estado, pago y buscador se abren con "Filtros".
  const [showMore, setShowMore] = useState(false)
  const more = showMore ? 'flex' : 'hidden sm:flex'
  return (
    <div className="surface flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-end gap-3">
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
        {/* Ancho fijo en pantallas amplias, como el buscador de las tablas de shadcn. */}
        <div className={cn(showMore ? 'block' : 'hidden sm:block', 'min-w-0 basis-full @3xl:basis-80')}>
          <SearchFilter key={values.q} value={values.q} onSubmit={(q) => onChange({ q })} />
        </div>
      </div>
      {onReset && (
        <Button data-clear-filters type="button" variant="ghost" className="h-11 w-fit text-primary md:h-8" onClick={onReset}>
          <RotateCcw aria-hidden="true" />{t.reservation.clearFilters}
        </Button>
      )}
    </div>
  )
}
