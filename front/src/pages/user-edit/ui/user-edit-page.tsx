// Perfil, estado de acceso y contraseña con acciones independientes.
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { useSession } from '@/entities/session'
import { useUser } from '@/entities/user'
import { PasswordForm, UserEditForm } from '@/features/user-manage'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'

export function UserEditPage() {
  const id = Number(useParams().id)
  const user = useUser(id)
  const session = useSession()
  if (user.isPending) return <LoadingBlock />
  if (user.isError) return <ErrorBlock error={user.error} onRetry={() => user.refetch()} />

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.user.editTitle} description={user.data.username} actions={
        <Button asChild variant="outline" className="h-11 md:h-8"><Link to={ROUTES.users}><ArrowLeft aria-hidden="true" />{t.user.back}</Link></Button>
      } />
      <div className="grid max-w-[58rem] items-start gap-4 @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <UserEditForm
          user={user.data}
          isSelf={session.data?.id === user.data.id}
          allowSuperadmin={session.data?.role === 'superadmin'}
        />
        <PasswordForm userId={user.data.id} />
      </div>
    </div>
  )
}
