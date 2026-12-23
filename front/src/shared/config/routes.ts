// Rutas de la app (docs/front/arquitectura/rutas.md). Cada pantalla nueva agrega la suya.
export const ROUTES = {
  login: '/login',
  home: '/',
  reservations: '/reservations',
  reservationNew: '/reservations/new',
  reservationDetail: '/reservations/:id',
  reservationEdit: '/reservations/:id/edit',
  customers: '/customers',
  customerNew: '/customers/new',
  customerEdit: '/customers/:id/edit',
  users: '/users',
  userNew: '/users/new',
  userEdit: '/users/:id/edit',
} as const

export const paths = {
  reservation: (id: number) => `/reservations/${id}`,
  reservationEdit: (id: number) => `/reservations/${id}/edit`,
  reservationNew: (date?: string, start?: string) => {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    if (start) params.set('start', start)
    const query = params.toString()
    return query ? `/reservations/new?${query}` : '/reservations/new'
  },
  customerEdit: (id: number) => `/customers/${id}/edit`,
  userEdit: (id: number) => `/users/${id}/edit`,
}

/** Vuelve a Inicio o al listado con el contexto de navegación original. */
export function reservationOrigin(state: unknown) {
  const target = typeof state === 'object' && state && 'returnTo' in state ? state.returnTo : undefined
  return typeof target === 'string' && (target === ROUTES.home || target === ROUTES.reservations || target.startsWith(ROUTES.reservations + '?'))
    ? target
    : ROUTES.reservations
}
