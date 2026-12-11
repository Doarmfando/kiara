// "Registrar pago": monto (propone el saldo) y metodo (SPEC-14 detalle, SPEC-05).
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { ReservationDetail } from '@/entities/reservation'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { AMOUNT_PATTERN, toCents } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { useAddPayment } from '../api/mutations'

type Props = { reservation: ReservationDetail }

export function AddPaymentForm({ reservation }: Props) {
  const add = useAddPayment(reservation.id)
  const schema = z.object({
    amount: z
      .string()
      .trim()
      .regex(AMOUNT_PATTERN, t.reservation.invalidAmount)
      .refine((value) => toCents(value) > 0, t.reservation.invalidAmount)
      .refine((value) => toCents(value) <= toCents(reservation.balance), t.payment.amountTooHigh),
    method: z.enum(['yape', 'cash']),
  })
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    values: { amount: reservation.balance, method: 'yape' },
  })
  const error = form.formState.errors.amount?.message

  const submit = form.handleSubmit((values) =>
    add.mutate(values, {
      onSuccess: () => toast.success(t.payment.registered),
      onError: (failure) => toast.error(errorMessage(failure)),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <h3 className="font-medium">{t.payment.register}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="payment-amount" label={t.payment.amount} error={error}>
          <Input
            {...fieldA11y('payment-amount', error)}
            inputMode="decimal"
            autoComplete="off"
            className="h-11 md:h-9"
            {...form.register('amount')}
          />
        </FormField>
        <FormField id="payment-method" label={t.payment.method}>
          <NativeSelect
            id="payment-method"
            className="w-full [&_select]:h-11 md:[&_select]:h-9"
            {...form.register('method')}
          >
            <NativeSelectOption value="yape">{t.payment.methods.yape}</NativeSelectOption>
            <NativeSelectOption value="cash">{t.payment.methods.cash}</NativeSelectOption>
          </NativeSelect>
        </FormField>
      </div>
      <Button type="submit" className="h-11 md:h-9 md:self-start" disabled={add.isPending}>
        {add.isPending ? t.payment.saving : t.payment.register}
      </Button>
    </form>
  )
}
