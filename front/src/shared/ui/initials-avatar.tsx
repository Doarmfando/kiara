// Iniciales para reconocer a la cuenta sin una imagen de perfil.
import { cn } from '@/shared/lib/utils'

export function InitialsAvatar({ name, className }: { name: string; className?: string }) {
  const parts = name.trim().split(/\s+/u)
  const initials = [parts[0], parts.length > 1 ? parts.at(-1) : undefined]
    .map((part) => Array.from(part ?? '')[0] ?? '')
    .join('')
    .toLocaleUpperCase('es-PE')

  return (
    <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-full bg-primary-subtle text-xs font-semibold text-primary', className)}>
      {initials}
    </span>
  )
}
