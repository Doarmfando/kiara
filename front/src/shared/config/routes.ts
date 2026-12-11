// Rutas de la app (docs/front/arquitectura/rutas.md). Cada pantalla nueva agrega la suya.
export const ROUTES = {
  login: '/login',
  home: '/',
  reservations: '/reservations',
  reservationNew: '/reservations/new',
  reservationDetail: '/reservations/:id',
  reservationEdit: '/reservations/:id/edit',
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
  userEdit: (id: number) => `/users/${id}/edit`,
}
