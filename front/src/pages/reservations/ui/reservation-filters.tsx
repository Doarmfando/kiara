// Filtros del listado en la URL (CA-05): fechas siempre visibles; en movil, el resto tras "Filtros".
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { cn } from '@/shared/lib/utils'

export type FilterValues = { from: string; to: string; status: string; payment: string; q: string }

type Props = { values: FilterValues; onChange: (changes: Partial<FilterValues>) => void }

const SELECT = 'w-full [&_select]:h-11 md:[&_select]:h-9'

export function ReservationFilters({ values, onChange }: Props) {
  const [showMore, setShowMore] = useState(false)
  const [q, setQ] = useState(values.q)

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
      <div className="grid grid-cols-2 gap-3 md:flex">
        <FormField id="filter-from" label={t.reservation.from}>
          <Input id="filter-from" type="date" className="h-11 md:h-9" value={values.from} onChange={(e) => onChange({ from: e.target.value })} />
        </FormField>
        <FormField id="filter-to" label={t.reservation.to}>
          <Input id="filter-to" type="date" className="h-11 md:h-9" value={values.to} onChange={(e) => onChange({ to: e.target.value })} />
        </FormField>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11 md:hidden"
        aria-expanded={showMore}
        aria-controls="more-filters"
        onClick={() => setShowMore((open) => !open)}
      >
        {t.reservation.filters}
      </Button>
      <div id="more-filters" className={cn('flex-col gap-3 md:flex md:flex-row md:items-end', showMore ? 'flex' : 'hidden')}>
        <FormField id="filter-status" label={t.reservation.statusFilter}>
          <NativeSelect id="filter-status" className={SELECT} value={values.status} onChange={(e) => onChange({ status: e.target.value })}>
            {Object.entries(t.reservation.statusFilterOptions).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="filter-payment" label={t.reservation.paymentFilter}>
          <NativeSelect id="filter-payment" className={SELECT} value={values.payment} onChange={(e) => onChange({ payment: e.target.value })}>
            <NativeSelectOption value="">{t.reservation.allPayments}</NativeSelectOption>
            {Object.entries(t.reservation.paymentStatus).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FormField>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            onChange({ q: q.trim() })
          }}
        >
          <FormField id="filter-q" label={t.reservation.search}>
            <Input
              id="filter-q"
              type="search"
              className="h-11 md:h-9"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onBlur={() => q.trim() !== values.q && onChange({ q: q.trim() })}
            />
          </FormField>
        </form>
      </div>
    </div>
  )
}
