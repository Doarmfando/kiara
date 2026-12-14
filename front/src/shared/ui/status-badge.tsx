// Estado como palabra de color, sin ícono ni fondo (PEN-19, parte 3).
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

const tones = {
  paid: 'text-paid-ink',
  partial: 'text-partial-ink',
  pending: 'text-pending-ink',
  reserved: 'text-reserved-ink',
  finished: 'text-finished-ink',
  cancelled: 'text-cancelled-ink',
  yape: 'text-yape-ink',
  cash: 'text-cash-ink',
}

export function StatusBadge({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return <span className={cn('text-sm font-medium', tones[tone])}>{children}</span>
}
