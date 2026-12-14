// Esquema y valores del formulario de reserva (SPEC-14). Las horas se escriben a mano (ADR-18).
import { z } from 'zod'
import { t } from '@/shared/i18n'
import { AMOUNT_PATTERN, toCents } from '@/shared/lib/money'

export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export const schema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t.reservation.required),
    start: z.string().regex(TIME_PATTERN, t.reservation.chooseStart),
    end: z.string().regex(TIME_PATTERN, t.reservation.chooseEnd),
    customerMode: z.enum(['existing', 'new']),
    customerId: z.number().nullable(),
    customerLabel: z.string(),
    newName: z.string(),
    newPhone: z.string(),
    price: z.string().trim().regex(AMOUNT_PATTERN, t.reservation.invalidAmount),
    advanceAmount: z.string().trim(),
    advanceMethod: z.enum(['yape', 'cash']),
    notes: z.string().max(500),
  })
  .superRefine((values, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    if (values.start && values.start === values.end) issue('end', t.reservation.sameTime)
    if (values.customerMode === 'existing' && values.customerId === null) {
      issue('customerId', t.customer.chooseOne)
    }
    if (values.customerMode === 'new') {
      if (values.newName.trim().length < 2) issue('newName', t.customer.nameRequired)
      if (!/^\d{9}$/.test(values.newPhone.replace(/[\s-]/g, ''))) issue('newPhone', t.customer.phoneInvalid)
    }
    if (values.advanceAmount) {
      if (!AMOUNT_PATTERN.test(values.advanceAmount)) issue('advanceAmount', t.reservation.invalidAmount)
      else if (
        AMOUNT_PATTERN.test(values.price) &&
        toCents(values.advanceAmount) > toCents(values.price)
      ) {
        issue('advanceAmount', t.reservation.advanceTooHigh)
      }
    }
  })

export type FormValues = z.infer<typeof schema>
