// Alta de usuario con los roles ya permitidos para la cuenta.
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useSession } from '@/entities/session'
import { UserCreateForm } from '@/features/user-manage'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'

export function UserNewPage() {
  const navigate = useNavigate()
  const session = useSession()
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.user.newTitle} actions={
        <Button asChild variant="outline" className="h-11 md:h-8"><Link to={ROUTES.users}><ArrowLeft aria-hidden="true" />{t.user.back}</Link></Button>
      } />
      <UserCreateForm
        allowSuperadmin={session.data?.role === 'superadmin'}
        onSaved={() => navigate(ROUTES.users, { replace: true })}
      />
    </div>
  )
}
