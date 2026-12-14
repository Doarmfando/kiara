// Cliente de la reserva: buscar por nombre o telefono, o registrar uno nuevo (SPEC-14 paso 4).
import { Plus, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useWatch, type UseFormReturn } from 'react-hook-form'
import { useCustomerSearch } from '@/entities/customer'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { SearchInput } from '@/shared/ui/search-input'
import type { FormValues } from '../model/form'

type Props = { form: UseFormReturn<FormValues> }

function useDebounced(value: string, delay = 250): string {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function CustomerField({ form }: Props) {
  const [query, setQuery] = useState('')
  const search = useCustomerSearch(useDebounced(query))
  const [mode, customerId, label] = useWatch({
    control: form.control,
    name: ['customerMode', 'customerId', 'customerLabel'],
  })
  const { errors } = form.formState

  const choose = (id: number | null, text: string) => {
    form.setValue('customerId', id, { shouldValidate: id !== null })
    form.setValue('customerLabel', text)
  }
  const switchMode = (next: FormValues['customerMode']) => {
    form.setValue('customerMode', next)
    form.clearErrors(['customerId', 'newName', 'newPhone'])
  }

  if (mode === 'new') {
    return (
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 text-sm font-medium">{t.customer.newCustomer}</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="new-name" label={t.customer.fullName} error={errors.newName?.message}>
            <Input
              {...fieldA11y('new-name', errors.newName?.message)}
              autoComplete="off"
              className="h-11 md:h-8"
              {...form.register('newName')}
            />
          </FormField>
          <FormField id="new-phone" label={t.customer.phone} error={errors.newPhone?.message}>
            <Input
              {...fieldA11y('new-phone', errors.newPhone?.message)}
              inputMode="numeric"
              autoComplete="off"
              className="h-11 md:h-8"
              {...form.register('newPhone')}
            />
          </FormField>
        </div>
        <Button type="button" variant="link" className="h-11 md:h-8 self-start px-0 md:h-8" onClick={() => switchMode('existing')}>
          {t.customer.existingCustomer}
        </Button>
      </fieldset>
    )
  }

  if (customerId !== null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-primary-subtle px-3 py-2.5">
          <span className="flex min-w-0 items-start gap-2 text-sm font-medium break-words"><UserRound className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />{label}</span>
          <Button type="button" variant="outline" className="h-11 md:h-8" onClick={() => choose(null, '')}>
            {t.customer.change}
          </Button>
        </div>
      </div>
    )
  }

  const results = search.data?.items ?? []
  return (
    <div className="flex flex-col gap-2">
      <FormField id="customer-search" label={t.customer.search} error={errors.customerId?.message}>
        <SearchInput
          {...fieldA11y('customer-search', errors.customerId?.message)}
          autoComplete="off"
          className="h-11 md:h-8"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </FormField>
      {query.trim().length >= 2 && (
        <ul className="flex flex-col gap-1" aria-live="polite">
          {search.isFetching && results.length === 0 && (
            <li className="text-sm text-muted-foreground">{t.customer.searching}</li>
          )}
          {search.isError && (
            <li role="alert" className="flex flex-wrap items-center gap-2 text-sm font-medium text-warning">
              {t.customer.searchError}
              <Button type="button" variant="outline" className="h-11 md:h-8" onClick={() => void search.refetch()}>{t.system.retry}</Button>
            </li>
          )}
          {!search.isError && !search.isFetching && results.length === 0 && (
            <li className="text-sm text-muted-foreground">{t.customer.noResults}</li>
          )}
          {results.map((customer) => (
            <li key={customer.id}>
              <Button
                type="button"
                variant="ghost"
                className="min-h-11 md:min-h-8 w-full justify-start whitespace-normal py-2 text-left not-disabled:hover:bg-primary-subtle"
                onClick={() => choose(customer.id, `${customer.full_name} · ${customer.phone}`)}
              >
                <span className="min-w-0 break-words font-medium">{customer.full_name}</span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">{customer.phone}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" variant="outline" className="h-11 md:h-8 self-start text-primary" onClick={() => switchMode('new')}>
        <Plus aria-hidden="true" />{t.customer.newCustomer}
      </Button>
    </div>
  )
}
