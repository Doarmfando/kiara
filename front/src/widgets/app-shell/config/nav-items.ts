// Entradas e iconos del menú, con la misma visibilidad por rol.
import { CalendarDays, Contact, LayoutDashboard, Users, type LucideIcon } from 'lucide-react'
import type { Role } from '@/entities/session'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'

type NavItem = { to: string; label: string; icon: LucideIcon; roles: readonly Role[] }

const ALL_ROLES: readonly Role[] = ['superadmin', 'admin', 'staff']
const MANAGERS: readonly Role[] = ['superadmin', 'admin']

export const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.home, label: t.nav.home, icon: LayoutDashboard, roles: ALL_ROLES },
  { to: ROUTES.reservations, label: t.nav.reservations, icon: CalendarDays, roles: ALL_ROLES },
  { to: ROUTES.customers, label: t.nav.customers, icon: Contact, roles: ALL_ROLES },
  { to: ROUTES.users, label: t.nav.users, icon: Users, roles: MANAGERS },
]
