// Usuario de la sesion actual, tal como lo devuelve GET /api/auth/me (SPEC-01).
export type Role = 'superadmin' | 'admin' | 'staff'

export type SessionUser = {
  id: number
  username: string
  full_name: string
  role: Role
}
