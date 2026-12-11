// Esquema y valores del formulario de reserva (SPEC-14).
import { z } from 'zod'
import { t } from '@/shared/i18n'
import { AMOUNT_PATTERN, toCents } from '@/shared/lib/money'
import { OTHER } from './time-options'

export const schema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t.reservation.required),
    start: z.string().min(1, t.reservation.chooseStart),
    otherTime: z.string(),
    duration: z.number().int().positive(t.reservation.required),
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
    if (values.start === OTHER && !values.otherTime) issue('otherTime', t.reservation.chooseStart)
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

/** Fecha y hora de inicio que se envian a la API, segun el bloque o "Otra hora". */
export function startOf(values: Pick<FormValues, 'date' | 'start' | 'otherTime'>): {
  date: string
  time: string
} | null {
  if (values.start === OTHER) return values.otherTime ? { date: values.date, time: values.otherTime } : null
  const [date, time] = values.start.split('|')
  return date && time ? { date, time } : null
}
