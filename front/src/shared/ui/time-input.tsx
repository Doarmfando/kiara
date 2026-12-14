// Hora en formato de 12 horas: se escribe ("7:30", "730" o "7:30 pm") y se elige a. m. o p. m.
// Entrega "HH:MM" de 24 horas, o "" si el campo queda vacío o no se entiende.
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { clock12, parseTime12, type Period } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { Input } from './input'

type Props = Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  value: string
  onValueChange: (value: string) => void
  /** Nombre del campo, para el grupo de a. m. y p. m. */
  label: string
}

type Draft = { text: string; period: Period }

const PERIODS: Period[] = ['am', 'pm']

function draftOf(value: string): Draft {
  // Vacío: p. m., porque casi todo se alquila de la tarde a la madrugada.
  if (!/^\d{2}:\d{2}$/.test(value)) return { text: '', period: 'pm' }
  const { hour, minute, period } = clock12(value)
  return { text: `${hour}:${minute}`, period }
}

export function TimeInput({ value, onValueChange, label, className, onBlur, ...props }: Props) {
  const [draft, setDraft] = useState(() => draftOf(value))
  const [synced, setSynced] = useState(value)
  // Si el valor cambia desde afuera (por ejemplo, la hora de fin propuesta), se muestra el nuevo.
  if (value !== synced) {
    setSynced(value)
    if (value && parseTime12(draft.text, draft.period)?.value !== value) setDraft(draftOf(value))
  }

  const update = (text: string, period: Period) => {
    const parsed = parseTime12(text, period)
    setDraft({ text, period: parsed?.period ?? period })
    // Mientras se escribe solo se avisa una hora completa o el campo vacío.
    if (parsed) onValueChange(parsed.value)
    else if (!text.trim()) onValueChange('')
  }

  return (
    <div className="flex min-w-0 gap-2">
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={10}
        placeholder={t.time.placeholder}
        className={cn('min-w-0 flex-1 tabular-nums', className)}
        value={draft.text}
        onChange={(event) => update(event.target.value, draft.period)}
        onBlur={(event) => {
          const parsed = parseTime12(draft.text, draft.period)
          if (parsed) setDraft(draftOf(parsed.value))
          else if (draft.text.trim()) onValueChange('')
          onBlur?.(event)
        }}
      />
      <div role="group" aria-label={t.time.periodGroup(label)} className="grid shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-muted p-0.5">
        {PERIODS.map((period) => (
          <button
            key={period}
            type="button"
            aria-pressed={draft.period === period}
            onClick={() => update(draft.text, period)}
            className="h-10 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-xs md:h-7"
          >
            {t.time[period]}
          </button>
        ))}
      </div>
    </div>
  )
}
