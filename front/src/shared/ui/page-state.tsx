// Estados de pantalla comunes (FE-12): carga, error con reintentar, sin acceso y vacio.
import { CalendarDays, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from './button'
import { Skeleton } from './skeleton'

export function LoadingBlock({ rows = 4 }: { rows?: number }) {
  return (
    <div className="surface flex flex-col gap-3 p-5" aria-busy="true" aria-label={t.system.loading}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  )
}

export function ForbiddenBlock() {
  return (
    <div role="alert" className="flex max-w-md flex-col gap-2">
      <h1 className="text-2xl font-semibold">{t.system.forbiddenTitle}</h1>
      <p className="text-muted-foreground">{t.system.forbiddenText}</p>
    </div>
  )
}

type ErrorProps = { error: unknown; onRetry: () => void }

/** Error de una consulta. 403 muestra "Sin acceso"; lo demas, el mensaje y reintentar. */
export function ErrorBlock({ error, onRetry }: ErrorProps) {
  if (error instanceof ApiError && error.status === 403) return <ForbiddenBlock />
  const title = error instanceof ApiError && error.status === 404 ? t.system.notFoundTitle : null
  return (
    <div role="alert" className="surface flex max-w-md flex-col items-start gap-3 p-5">
      {title && <h1 className="text-2xl font-semibold">{title}</h1>}
      <p className="text-muted-foreground">{errorMessage(error)}</p>
      <Button variant="outline" className="h-11 md:h-9" onClick={onRetry}>
        {t.system.retry}
      </Button>
    </div>
  )
}

export function EmptyBlock({ text, title, icon: Icon = CalendarDays, action, embedded }: {
  text: string
  title?: string
  icon?: LucideIcon
  action?: ReactNode
  embedded?: boolean
}) {
  return (
    <div className={cn('flex min-h-44 flex-col items-center justify-center gap-2 px-5 py-8 text-center', !embedded && 'surface')}>
      <span className="mb-1 grid size-10 place-items-center rounded-xl bg-primary-subtle text-primary"><Icon aria-hidden="true" className="size-5" /></span>
      {title && <p className="text-sm font-semibold">{title}</p>}
      <p className="text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
