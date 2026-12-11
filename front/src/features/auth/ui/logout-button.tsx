// Boton "Salir": cierra la sesion y lleva al login (SPEC-11).
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { useLogout } from '../api/auth-mutations'

export function LogoutButton() {
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <Button
      variant="outline"
      className="h-11 w-full md:h-9"
      disabled={logout.isPending}
      onClick={() => logout.mutate(undefined, { onSettled: () => navigate(ROUTES.login) })}
    >
      {t.auth.logout}
    </Button>
  )
}
