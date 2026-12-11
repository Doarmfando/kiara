// Monto con la tarifa sugerida, adelanto opcional y notas (SPEC-14 pasos 5 a 7; SPEC-08).
import { useWatch, type UseFormReturn } from 'react-hook-form'
import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Textarea } from '@/shared/ui/textarea'
import type { FormValues } from '../model/form'

type Props = {
  form: UseFormReturn<FormValues>
  isNew: boolean
  suggested: string | null
  priceEdited: boolean
  onPriceEdited: (edited: boolean) => void
}

export function ExtraFields({ form, isNew, suggested, priceEdited, onPriceEdited }: Props) {
  const { errors } = form.formState
  const price = form.register('price')
  const currentPrice = useWatch({ control: form.control, name: 'price' })
  const showRate = priceEdited && suggested !== null && suggested !== currentPrice

  return (
    <div className="flex flex-col gap-4">
      <FormField id="price" label={t.reservation.priceLabel} error={errors.price?.message}>
        <Input
          {...fieldA11y('price', errors.price?.message)}
          inputMode="decimal"
          autoComplete="off"
          className="h-11 md:h-9 md:max-w-48"
          {...price}
          onChange={(event) => {
            onPriceEdited(true)
            void price.onChange(event)
          }}
        />
      </FormField>
      {showRate && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{t.reservation.rateHint(formatMoney(suggested))}</span>
          <Button
            type="button"
            variant="outline"
            className="h-11 md:h-8"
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
        <fieldset className="grid gap-4 md:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">{t.reservation.advance}</legend>
          <FormField id="advance" label={t.reservation.advanceAmount} error={errors.advanceAmount?.message}>
            <Input
              {...fieldA11y('advance', errors.advanceAmount?.message)}
              inputMode="decimal"
              autoComplete="off"
              className="h-11 md:h-9"
              {...form.register('advanceAmount')}
            />
          </FormField>
          <FormField id="advance-method" label={t.reservation.method}>
            <NativeSelect
              id="advance-method"
              className="w-full [&_select]:h-11 md:[&_select]:h-9"
              {...form.register('advanceMethod')}
            >
              <NativeSelectOption value="yape">{t.payment.methods.yape}</NativeSelectOption>
              <NativeSelectOption value="cash">{t.payment.methods.cash}</NativeSelectOption>
            </NativeSelect>
          </FormField>
        </fieldset>
      )}

      <FormField id="notes" label={t.reservation.notesOptional} error={errors.notes?.message}>
        <Textarea {...fieldA11y('notes', errors.notes?.message)} rows={2} {...form.register('notes')} />
      </FormField>
    </div>
  )
}
