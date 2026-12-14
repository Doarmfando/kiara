// Boton "Salir": cierra la sesion y lleva al login (SPEC-11).
import { LogOut } from 'lucide-react'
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
      variant="ghost"
      className="h-11 w-full justify-start text-muted-foreground md:h-8"
      disabled={logout.isPending}
      onClick={() => logout.mutate(undefined, { onSettled: () => navigate(ROUTES.login) })}
    >
      <LogOut aria-hidden="true" />
      {t.auth.logout}
    </Button>
  )
}
