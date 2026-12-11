// Marco de las pantallas con sesion: barra lateral fija en escritorio, Sheet en movil (SPEC-11, RS).
import { Outlet } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { t } from '@/shared/i18n'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/ui/sidebar'
import { AppSidebar } from './app-sidebar'

type Props = { user: SessionUser }

export function AppShell({ user }: Props) {
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-background px-2 pt-[env(safe-area-inset-top)] md:hidden">
          <SidebarTrigger className="size-11" aria-label={t.nav.openMenu} />
          <span className="font-semibold">{t.nav.appName}</span>
        </header>
        <div className="flex min-w-0 flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
