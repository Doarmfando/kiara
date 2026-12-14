// Método con el que se registró un cobro.
import { t } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/status-badge'
import type { PaymentMethod } from '../model/types'

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  return <StatusBadge tone={method}>{t.payment.methods[method]}</StatusBadge>
}
