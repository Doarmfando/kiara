// Router de la app: cada pagina se carga a demanda (rutas.md).
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { ErrorBoundary } from './error-boundary'
import { RedirectIfSession, RequireRole, RequireSession } from './guards'
import { LoadingScreen } from './system-screens'

const LoginPage = lazy(() => import('@/pages/login').then((m) => ({ default: m.LoginPage })))
const HomePage = lazy(() => import('@/pages/home').then((m) => ({ default: m.HomePage })))
const ReservationsPage = lazy(() =>
  import('@/pages/reservations').then((m) => ({ default: m.ReservationsPage })),
)
const ReservationNewPage = lazy(() =>
  import('@/pages/reservation-new').then((m) => ({ default: m.ReservationNewPage })),
)
const ReservationDetailPage = lazy(() =>
  import('@/pages/reservation-detail').then((m) => ({ default: m.ReservationDetailPage })),
)
const ReservationEditPage = lazy(() =>
  import('@/pages/reservation-edit').then((m) => ({ default: m.ReservationEditPage })),
)
const CustomersPage = lazy(() =>
  import('@/pages/customers').then((m) => ({ default: m.CustomersPage })),
)
const CustomerNewPage = lazy(() =>
  import('@/pages/customer-new').then((m) => ({ default: m.CustomerNewPage })),
)
const CustomerEditPage = lazy(() =>
  import('@/pages/customer-edit').then((m) => ({ default: m.CustomerEditPage })),
)
const UsersPage = lazy(() => import('@/pages/users').then((m) => ({ default: m.UsersPage })))
const UserNewPage = lazy(() => import('@/pages/user-new').then((m) => ({ default: m.UserNewPage })))
const UserEditPage = lazy(() =>
  import('@/pages/user-edit').then((m) => ({ default: m.UserEditPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage })),
)

export function AppRouter() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route element={<RedirectIfSession />}>
              <Route path={ROUTES.login} element={<LoginPage />} />
            </Route>
            <Route element={<RequireSession />}>
              <Route path={ROUTES.home} element={<HomePage />} />
              <Route path={ROUTES.reservations} element={<ReservationsPage />} />
              <Route path={ROUTES.reservationNew} element={<ReservationNewPage />} />
              <Route path={ROUTES.reservationDetail} element={<ReservationDetailPage />} />
              <Route path={ROUTES.reservationEdit} element={<ReservationEditPage />} />
              <Route path={ROUTES.customers} element={<CustomersPage />} />
              <Route path={ROUTES.customerNew} element={<CustomerNewPage />} />
              <Route path={ROUTES.customerEdit} element={<CustomerEditPage />} />
              <Route element={<RequireRole roles={['superadmin', 'admin']} />}>
                <Route path={ROUTES.users} element={<UsersPage />} />
                <Route path={ROUTES.userNew} element={<UserNewPage />} />
                <Route path={ROUTES.userEdit} element={<UserEditPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
