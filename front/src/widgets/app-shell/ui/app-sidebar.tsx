// Barra lateral: logo, menu segun el rol y usuario con "Salir" (SPEC-11).
import { Link, useLocation } from 'react-router'
import type { SessionUser } from '@/entities/session'
import { LogoutButton } from '@/features/auth'
import { t } from '@/shared/i18n'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/ui/sidebar'
import { NAV_ITEMS } from '../config/nav-items'

type Props = { user: SessionUser }

function isActivePath(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}

export function AppSidebar({ user }: Props) {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role))

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4">
        <div className="inline-flex flex-col items-center gap-1 self-start">
          <img src="/logo-atlas.webp" alt="" className="h-10 w-auto mix-blend-multiply" />
          <span className="text-sm font-bold tracking-[0.2em] uppercase">{t.nav.brandName}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {items.map((item) => {
              const active = isActivePath(pathname, item.to)
              return (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={active} size="lg">
                    <Link
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      {item.label}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-3 px-4 py-4">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{user.full_name}</span>
          <span className="text-xs text-muted-foreground">{t.nav.roles[user.role]}</span>
        </div>
        <LogoutButton />
      </SidebarFooter>
    </Sidebar>
  )
}
