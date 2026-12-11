// Pantallas del sistema compartidas por el router: carga inicial y error con reintentar.
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

export function LoadingScreen() {
  return (
    <div className="flex min-h-dvh" aria-busy="true">
      <Skeleton className="hidden w-64 rounded-none md:block" />
      <div className="flex flex-1 flex-col gap-4 p-6 md:p-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
    </div>
  )
}

type ErrorScreenProps = { title?: string; message?: string; onRetry: () => void }

export function ErrorScreen({ title, message, onRetry }: ErrorScreenProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div role="alert" className="flex max-w-sm flex-col items-start gap-4">
        <h1 className="text-2xl font-semibold">{title ?? t.system.errorTitle}</h1>
        <p className="text-muted-foreground">{message ?? t.system.errorText}</p>
        <Button className="h-11 md:h-9" onClick={onRetry}>
          {t.system.retry}
        </Button>
      </div>
    </main>
  )
}
