// Filtros de Alquileres vinculados con la URL, con búsqueda y limpieza explícitas.
import { ListFilter, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { SearchInput } from '@/shared/ui/search-input'

export type FilterValues = { from: string; to: string; status: string; payment: string; q: string }

type Props = { values: FilterValues; onChange: (changes: Partial<FilterValues>) => void; onReset?: () => void }

const selectClass = 'w-full [&_select]:h-11'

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
              id="filter-q" className="h-11" value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={(event) => {
                if (event.relatedTarget?.closest('[data-clear-filters]')) return
                if (draft.trim() !== value) onSubmit(draft.trim())
              }}
            />
          </div>
          <Button type="submit" variant="outline" className="h-11">{t.reservation.searchAction}</Button>
        </div>
      </FormField>
    </form>
  )
}

export function ReservationFilters({ values, onChange, onReset }: Props) {
  const [showMore, setShowMore] = useState(false)
  return (
    <div className="surface p-3.5 sm:p-4">
      <div className="grid gap-3 @4xl:grid-cols-[minmax(17rem,0.86fr)_minmax(0,2fr)]">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <FormField id="filter-from" label={t.reservation.from}>
            <Input id="filter-from" type="date" className="h-11" value={values.from} onChange={(e) => onChange({ from: e.target.value })} />
          </FormField>
          <FormField id="filter-to" label={t.reservation.to}>
            <Input id="filter-to" type="date" className="h-11" value={values.to} onChange={(e) => onChange({ to: e.target.value })} />
          </FormField>
        </div>
        <Button
          type="button" variant="outline" className="h-11 w-fit sm:hidden"
          aria-expanded={showMore} aria-controls="more-filters" onClick={() => setShowMore((open) => !open)}
        >
          <ListFilter aria-hidden="true" />{t.reservation.filters}
        </Button>
        <div id="more-filters" className={cn('grid-cols-2 gap-3 sm:grid @3xl:grid-cols-[minmax(7rem,0.7fr)_minmax(7rem,0.7fr)_minmax(13rem,1.6fr)]', showMore ? 'grid' : 'hidden')}>
          <FormField id="filter-status" label={t.reservation.statusFilter}>
            <NativeSelect id="filter-status" className={selectClass} value={values.status} onChange={(e) => onChange({ status: e.target.value })}>
              {Object.entries(t.reservation.statusFilterOptions).map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
            </NativeSelect>
          </FormField>
          <FormField id="filter-payment" label={t.reservation.paymentFilter}>
            <NativeSelect id="filter-payment" className={selectClass} value={values.payment} onChange={(e) => onChange({ payment: e.target.value })}>
              <NativeSelectOption value="">{t.reservation.allPayments}</NativeSelectOption>
              {Object.entries(t.reservation.paymentStatus).map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
            </NativeSelect>
          </FormField>
          <div className="col-span-2 @3xl:col-span-1">
            <SearchFilter key={values.q} value={values.q} onSubmit={(q) => onChange({ q })} />
          </div>
        </div>
      </div>
      {onReset && (
        <Button data-clear-filters type="button" variant="ghost" className="mt-3 h-11 text-primary" onClick={onReset}>
          <RotateCcw aria-hidden="true" />{t.reservation.clearFilters}
        </Button>
      )}
    </div>
  )
}
