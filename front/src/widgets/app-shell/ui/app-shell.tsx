// Marco adaptable, ruta visible y acceso por teclado al contenido.
import { useEffect } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link, matchPath, Outlet, useLocation } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/ui/sidebar'
import { AppSidebar } from './app-sidebar'

const modules = [
  { path: ROUTES.reservationNew, title: t.reservation.newTitle, parent: ROUTES.reservations, label: t.nav.reservations },
  { path: ROUTES.reservationEdit, title: t.reservation.editTitle, parent: ROUTES.reservations, label: t.nav.reservations },
  { path: ROUTES.reservationDetail, title: t.reservation.detailTitle, crumb: t.nav.detail, parent: ROUTES.reservations, label: t.nav.reservations },
  { path: ROUTES.userNew, title: t.user.newTitle, parent: ROUTES.users, label: t.nav.users },
  { path: ROUTES.userEdit, title: t.user.editTitle, parent: ROUTES.users, label: t.nav.users },
  { path: ROUTES.reservations, title: t.nav.reservations },
  { path: ROUTES.users, title: t.nav.users },
  { path: ROUTES.home, title: t.nav.home },
]

export function AppShell({ user }: { user: SessionUser }) {
  const { pathname } = useLocation()
  const page = modules.find((module) => matchPath(module.path, pathname))
  const title = page?.title ?? t.nav.home
  useEffect(() => {
    document.title = `${title} | ${t.nav.appName}`
  }, [title])

  return (
    <SidebarProvider>
      <a href="#main-content" className="sr-only z-50 rounded-lg bg-card px-4 py-3 text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{t.nav.skip}</a>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-20 border-b bg-card pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex min-h-14 max-w-[96rem] items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            <SidebarTrigger id="main-menu-button" className="size-11 text-muted-foreground" aria-label={t.nav.toggleMenu} />
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border-strong" />
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <BrandLogo className="size-8" />
              <span className="font-semibold tracking-tight">{t.nav.brandName}</span>
            </div>
            <nav aria-label={t.nav.breadcrumbs} className="flex min-w-0 items-center gap-1.5 text-sm max-sm:ml-auto">
              {page?.parent && (
                <>
                  <Link className="truncate text-muted-foreground hover:text-primary" to={page.parent}>{page.label}</Link>
                  <ChevronRight aria-hidden="true" className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
                </>
              )}
              <span aria-current="page" className={page?.parent ? "hidden truncate font-medium sm:inline" : "truncate font-medium"} title={page?.crumb ?? title}>{page?.crumb ?? title}</span>
            </nav>
          </div>
        </header>
        <div id="main-content" tabIndex={-1} className="@container mx-auto flex w-full min-w-0 max-w-[96rem] flex-1 flex-col px-4 py-5 focus:outline-none sm:px-6 sm:py-7 lg:px-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
