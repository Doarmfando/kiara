// Importe, adelanto opcional, método y notas con la validación existente.
import { Wallet } from 'lucide-react'
import { useWatch, type UseFormReturn } from 'react-hook-form'
import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { MoneyInput } from '@/shared/ui/money-input'
import { PaymentMethodPicker } from '@/shared/ui/payment-method-picker'
import { Textarea } from '@/shared/ui/textarea'
import type { FormValues } from '../model/form'

type Props = { form: UseFormReturn<FormValues>; isNew: boolean; suggested: string | null; priceEdited: boolean; onPriceEdited: (edited: boolean) => void }

export function ExtraFields({ form, isNew, suggested, priceEdited, onPriceEdited }: Props) {
  const { errors } = form.formState
  const price = form.register('price')
  const [currentPrice, notes] = useWatch({ control: form.control, name: ['price', 'notes'] })
  const showRate = priceEdited && suggested !== null && suggested !== currentPrice

  return (
    <>
      <section className="field-section space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Wallet className="size-4 text-primary" aria-hidden="true" />{t.reservation.paymentInfo}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="price" label={t.reservation.priceLabel} error={errors.price?.message}>
            <MoneyInput
              {...fieldA11y('price', errors.price?.message)} className="h-11 md:h-8 sm:max-w-56" {...price}
              onChange={(event) => {
                onPriceEdited(true)
                void price.onChange(event)
              }}
            />
          </FormField>
          {isNew && (
            <FormField id="advance" label={t.reservation.advance} error={errors.advanceAmount?.message}>
              <MoneyInput {...fieldA11y('advance', errors.advanceAmount?.message)} className="h-11 md:h-8 sm:max-w-56" {...form.register('advanceAmount')} />
            </FormField>
          )}
        </div>
        {showRate && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-primary-subtle px-3 py-1 text-sm text-primary">
            <span>{t.reservation.rateHint(formatMoney(suggested))}</span>
            <Button
              type="button" variant="ghost" className="h-11 md:h-8 text-primary"
              onClick={() => {
                form.setValue('price', suggested, { shouldValidate: true })
                onPriceEdited(false)
              }}
            >
              {t.reservation.useRate}
            </Button>
          </div>
        )}
        {isNew && (
          <div className="max-w-md">
            <PaymentMethodPicker field={form.register('advanceMethod')} />
          </div>
        )}
      </section>
      <section className="field-section">
        <FormField id="notes" label={t.reservation.notesOptional} error={errors.notes?.message}>
          <Textarea {...fieldA11y('notes', errors.notes?.message)} rows={2} maxLength={500} {...form.register('notes')} />
          <p className="text-right text-xs text-muted-foreground tabular-nums">{notes.length} / 500</p>
        </FormField>
      </section>
    </>
  )
}
