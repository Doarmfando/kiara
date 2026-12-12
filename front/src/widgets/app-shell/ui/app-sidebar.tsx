// Menú Bimbolera y cuenta de la sesión activa.
import { Link, useLocation } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { LogoutButton } from '@/features/auth'
import { t } from '@/shared/i18n'
import { AtlasSignature } from '@/shared/ui/atlas-signature'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { InitialsAvatar } from '@/shared/ui/initials-avatar'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/shared/ui/sidebar'
import { NAV_ITEMS } from '../config/nav-items'

export function AppSidebar({ user }: { user: SessionUser }) {
  const { setOpenMobile, isMobile, state } = useSidebar()
  const compact = !isMobile && state === 'collapsed'
  const { pathname } = useLocation()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role))

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center gap-3 px-4 py-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <BrandLogo className="group-data-[collapsible=icon]:size-9" />
        <div className="min-w-0 group-data-[collapsible=icon]:sr-only">
          <p className="text-lg leading-tight font-semibold tracking-tight">{t.nav.brandName}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.nav.facility}</p>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label={t.nav.navigation} className="px-2">
          <SidebarMenu className="gap-1">
            {items.map(({ to, label, icon: Icon }) => {
              const active = pathname === to || (to !== '/' && pathname.startsWith(to + '/'))
              return (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton
                    asChild isActive={active} size="lg" tooltip={label}
                    className="relative h-11 gap-3 px-3 text-sm text-muted-foreground [&>svg]:size-[18px] group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center data-active:font-semibold"
                  >
                    <Link to={to} aria-label={label} aria-current={active ? 'page' : undefined} onClick={() => setOpenMobile(false)}>
                      <Icon aria-hidden="true" />
                      <span className="group-data-[collapsible=icon]:sr-only">{label}</span>
                      {active && <span aria-hidden="true" className="absolute inset-y-2.5 left-0 w-0.5 rounded-r-full bg-primary" />}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter className="gap-0 border-t px-3 pt-4 pb-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <div className="mb-3 flex min-w-0 items-center gap-2.5 px-1">
          <InitialsAvatar name={user.full_name} />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold" title={user.full_name}>{user.full_name}</p>
            <p className="text-xs text-muted-foreground">{t.nav.roles[user.role]}</p>
          </div>
        </div>
        <LogoutButton showTooltip={compact} />
        <div className="mt-1 flex w-full justify-center border-t py-3.5">
          <AtlasSignature variant={compact ? 'compact' : 'sidebar'} />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
