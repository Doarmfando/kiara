// Selector de método con radios nativos y la misma integración de formulario.
import { Banknote, Smartphone } from 'lucide-react'
import { t } from '@/shared/i18n'

const methods = [
  { value: 'yape', icon: Smartphone },
  { value: 'cash', icon: Banknote },
] as const

type Field = Pick<React.ComponentPropsWithRef<'input'>, 'name' | 'onChange' | 'onBlur' | 'ref'>

export function PaymentMethodPicker({ field }: { field: Field }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm leading-none font-medium">{t.payment.method}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {methods.map(({ value, icon: Icon }) => (
          <label key={value} className="relative min-w-0 cursor-pointer">
            <input {...field} type="radio" value={value} className="peer sr-only" />
            <span className="flex min-h-11 md:min-h-8 items-center justify-center gap-1.5 rounded-md border border-transparent px-1 text-sm font-medium text-muted-foreground transition-colors hover:bg-card peer-checked:border-border-strong peer-checked:bg-card peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {t.payment.methods[value]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
