// Barra lateral al estilo de shadcn: marca, menú según el rol y la cuenta con "Salir" (SPEC-11).
// Sin avatar: el sistema no maneja perfiles ni fotos.
import { Link, useLocation } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { LogoutButton } from '@/features/auth'
import { t } from '@/shared/i18n'
import { BrandLogo } from '@/shared/ui/brand-logo'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/ui/sidebar'
import { NAV_ITEMS } from '../config/nav-items'

function isActivePath(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}

export function AppSidebar({ user }: { user: SessionUser }) {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role))

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <BrandLogo className="size-8 rounded-md" />
          <div className="grid min-w-0 leading-tight">
            <span className="truncate text-sm font-semibold">{t.nav.brandName}</span>
            <span className="truncate text-xs text-muted-foreground">{t.nav.facility}</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label={t.nav.navigation}>
              <SidebarMenu>
                {items.map(({ to, label, icon: Icon }) => {
                  const active = isActivePath(pathname, to)
                  return (
                    <SidebarMenuItem key={to}>
                      <SidebarMenuButton asChild isActive={active} className="max-md:h-11">
                        <Link
                          to={to}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setOpenMobile(false)}
                        >
                          <Icon aria-hidden="true" />
                          <span>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="grid min-w-0 px-2 leading-tight">
          <span className="truncate text-sm font-medium">{user.full_name}</span>
          <span className="truncate text-xs text-muted-foreground">{t.nav.roles[user.role]}</span>
        </div>
        <LogoutButton />
      </SidebarFooter>
    </Sidebar>
  )
}
