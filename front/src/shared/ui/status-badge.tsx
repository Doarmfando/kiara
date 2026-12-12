// Indicador compacto que combina texto, icono y color semántico.
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

const variants = {
  paid: 'bg-paid-surface text-paid-ink',
  partial: 'bg-partial-surface text-partial-ink',
  pending: 'bg-pending-surface text-pending-ink',
  reserved: 'bg-reserved-surface text-reserved-ink',
  finished: 'bg-finished-surface text-finished-ink',
  cancelled: 'bg-cancelled-surface text-cancelled-ink',
  yape: 'bg-yape-surface text-yape-ink',
  cash: 'bg-cash-surface text-cash-ink',
}

export function StatusBadge({ tone, icon: Icon, children }: { tone: keyof typeof variants; icon: LucideIcon; children: ReactNode }) {
  return (
    <span className={cn('inline-flex min-h-6 w-fit max-w-full items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold', variants[tone])}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {children}
    </span>
  )
}
