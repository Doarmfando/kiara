// Entrada decimal con símbolo de soles fuera del valor enviado.
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Input } from './input'

export function MoneyInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">{t.payment.currency}</span>
      <Input {...props} inputMode="decimal" autoComplete="off" className={cn('pl-9 tabular-nums', className)} />
    </div>
  )
}
