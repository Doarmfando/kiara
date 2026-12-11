// Pantalla del sistema para rutas que no existen (rutas.md).
import { Link } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="flex max-w-sm flex-col items-start gap-4">
        <h1 className="text-2xl font-semibold">{t.system.notFoundTitle}</h1>
        <p className="text-muted-foreground">{t.system.notFoundText}</p>
        <Button asChild className="h-11 md:h-9">
          <Link to={ROUTES.home}>{t.system.goHome}</Link>
        </Button>
      </div>
    </main>
  )
}
