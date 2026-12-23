// Marco al estilo de shadcn (SPEC-11): barra lateral, barra superior solo con el botón de menú
// (y la marca en celular), contenido y pie con la firma de ATLAS. El título de cada página va en
// la página; aquí solo se pone el de la pestaña del navegador.
import { useEffect } from 'react'
import { matchPath, Outlet, useLocation } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { AtlasSignature } from '@/shared/ui/atlas-signature'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/ui/sidebar'
import { AppSidebar } from './app-sidebar'

const TAB_TITLES = [
  { path: ROUTES.reservationNew, title: t.reservation.newTitle },
  { path: ROUTES.reservationEdit, title: t.reservation.editTitle },
  { path: ROUTES.reservationDetail, title: t.reservation.detailTitle },
  { path: ROUTES.customerNew, title: t.customer.newTitle },
  { path: ROUTES.customerEdit, title: t.customer.editTitle },
  { path: ROUTES.userNew, title: t.user.newTitle },
  { path: ROUTES.userEdit, title: t.user.editTitle },
  { path: ROUTES.reservations, title: t.nav.reservations },
  { path: ROUTES.customers, title: t.nav.customers },
  { path: ROUTES.users, title: t.nav.users },
  { path: ROUTES.home, title: t.nav.home },
]

export function AppShell({ user }: { user: SessionUser }) {
  const { pathname } = useLocation()
  const title = TAB_TITLES.find((page) => matchPath(page.path, pathname))?.title ?? t.nav.home
  useEffect(() => {
    document.title = `${title} | ${t.nav.appName}`
  }, [title])

  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2"
      >
        {t.nav.skip}
      </a>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 border-b bg-background pt-[env(safe-area-inset-top)]">
          <div className="flex h-12 items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 size-11 md:size-8" aria-label={t.nav.toggleMenu} />
            <div className="flex min-w-0 items-center gap-2 md:hidden">
              <BrandLogo className="size-7 rounded-md" />
              <span className="truncate text-sm font-semibold">{t.nav.brandName}</span>
            </div>
          </div>
        </header>
        <div
          id="main-content"
          tabIndex={-1}
          className="@container flex min-w-0 flex-1 flex-col gap-4 p-4 focus:outline-none md:p-6"
        >
          <Outlet />
        </div>
        <footer className="flex justify-center border-t px-4 py-3">
          <AtlasSignature />
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
