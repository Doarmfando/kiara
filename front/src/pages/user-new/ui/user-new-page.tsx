// Nuevo usuario. "Superadmin" solo se ofrece a un superadmin (SPEC-15, DA-14).
import { Link, useNavigate } from 'react-router'
import { useSession } from '@/entities/session'
import { UserCreateForm } from '@/features/user-manage'
import { t } from '@/shared/i18n'
import { ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'

export function UserNewPage() {
  const navigate = useNavigate()
  const session = useSession()
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t.user.newTitle}</h1>
        <Button asChild variant="outline" className="h-11 md:h-9">
          <Link to={ROUTES.users}>{t.user.back}</Link>
        </Button>
      </header>
      <UserCreateForm
        allowSuperadmin={session.data?.role === 'superadmin'}
        onSaved={() => navigate(ROUTES.users, { replace: true })}
      />
    </div>
  )
}
