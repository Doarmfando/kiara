// Guardas de sesion (rutas.md). Ocultar algo no protege nada: el backend decide siempre.
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router'
import { useSession, type Role } from '@/entities/session'
import { errorMessage } from '@/shared/api'
import { ROUTES } from '@/shared/config/routes'
import { safeNext } from '@/shared/lib/safe-next'
import { ForbiddenBlock } from '@/shared/ui/page-state'
import { AppShell } from '@/widgets/app-shell'
import { ErrorScreen, LoadingScreen } from './system-screens'

/** Rutas con sesion: sin sesion lleva a /login?next=<ruta actual>; con sesion, el marco. */
export function RequireSession() {
  const session = useSession()
  const location = useLocation()

  if (session.isPending) return <LoadingScreen />
  if (session.isError) {
    return <ErrorScreen message={errorMessage(session.error)} onRetry={() => session.refetch()} />
  }
  if (!session.data) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`${ROUTES.login}?next=${next}`} replace />
  }
  return <AppShell user={session.data} />
}

/** Rutas por rol (rutas.md): sin el rol, "Sin acceso" dentro del marco. Decide el backend igual. */
export function RequireRole({ roles }: { roles: readonly Role[] }) {
  const session = useSession()
  if (!session.data || !roles.includes(session.data.role)) return <ForbiddenBlock />
  return <Outlet />
}

/** /login: con sesion activa redirige a `next` o al inicio. */
export function RedirectIfSession() {
  const session = useSession()
  const [params] = useSearchParams()

  if (session.isPending) return <LoadingScreen />
  if (session.data) {
    return <Navigate to={safeNext(params.get('next'), ROUTES.home)} replace />
  }
  return <Outlet />
}
