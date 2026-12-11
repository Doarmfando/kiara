// Campo de formulario: etiqueta, control, ayuda y error ligado por aria-describedby (A11Y-01).
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { Label } from './label'

type Props = {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

export function FormField({ id, label, error, hint, className, children }: Props) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** Atributos de accesibilidad para el control de un FormField. */
export function fieldA11y(id: string, error?: string, hint?: string) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
}
