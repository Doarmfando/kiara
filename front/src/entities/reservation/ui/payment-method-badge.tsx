// Método con el que se registró un cobro.
import { Banknote, Smartphone } from 'lucide-react'
import { t } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/status-badge'
import type { PaymentMethod } from '../model/types'

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  return <StatusBadge tone={method} icon={method === 'yape' ? Smartphone : Banknote}>{t.payment.methods[method]}</StatusBadge>
}
