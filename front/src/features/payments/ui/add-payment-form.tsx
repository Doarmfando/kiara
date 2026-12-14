// "Registrar pago": monto (propone el saldo) y metodo (SPEC-14 detalle, SPEC-05).
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { ReservationDetail } from '@/entities/reservation'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { AMOUNT_PATTERN, toCents } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { MoneyInput } from '@/shared/ui/money-input'
import { PaymentMethodPicker } from '@/shared/ui/payment-method-picker'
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
      <div className={cn('grid items-start gap-2.5', reservation.balance.length <= 8 && 'grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]')}>
        <FormField id="payment-amount" label={t.payment.amount} error={error}>
          <MoneyInput
            {...fieldA11y('payment-amount', error)}
            className="mt-1 h-11 md:h-8"
            {...form.register('amount')}
          />
        </FormField>
        <PaymentMethodPicker field={form.register('method')} />
      </div>
      <Button type="submit" className="h-11 md:h-8 w-full" disabled={add.isPending}>
        {add.isPending ? t.payment.saving : t.payment.register}
      </Button>
    </form>
  )
}
