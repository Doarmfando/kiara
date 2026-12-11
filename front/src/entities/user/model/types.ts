// Usuario gestionado, como lo devuelve GET /api/users (SPEC-02).
export type UserRole = 'superadmin' | 'admin' | 'staff'

export type ManagedUser = {
  id: number
  username: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export type UserFilters = { q?: string; is_active?: 'true' | 'false'; page?: number }
