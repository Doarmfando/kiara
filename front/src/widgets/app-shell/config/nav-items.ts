// Entradas del menu por rol. El trabajador no ve Usuarios (DA-01).
import type { Role } from '@/entities/session'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'

export type NavItem = { to: string; label: string; roles: readonly Role[] }

const ALL_ROLES: readonly Role[] = ['superadmin', 'admin', 'staff']
const MANAGERS: readonly Role[] = ['superadmin', 'admin']

export const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.home, label: t.nav.home, roles: ALL_ROLES },
  { to: ROUTES.reservations, label: t.nav.reservations, roles: ALL_ROLES },
  { to: ROUTES.users, label: t.nav.users, roles: MANAGERS },
]
