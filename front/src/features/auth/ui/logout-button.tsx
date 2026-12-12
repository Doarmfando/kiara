// Boton "Salir": cierra la sesion y lleva al login (SPEC-11).
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { useLogout } from '../api/auth-mutations'

export function LogoutButton({ showTooltip = false }: { showTooltip?: boolean }) {
  const logout = useLogout()
  const navigate = useNavigate()

  const button = (
    <Button
      variant="ghost"
      className="h-11 w-full justify-start gap-2 text-muted-foreground group-data-[collapsible=icon]:size-11 group-data-[collapsible=icon]:justify-center"
      aria-label={t.auth.logout}
      disabled={logout.isPending}
      onClick={() => logout.mutate(undefined, { onSettled: () => navigate(ROUTES.login) })}
    >
      <LogOut aria-hidden="true" />
      <span className="group-data-[collapsible=icon]:sr-only">{t.auth.logout}</span>
    </Button>
  )

  if (!showTooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>{t.auth.logout}</TooltipContent>
    </Tooltip>
  )
}
