// Editar usuario y cambiar su contrasena (SPEC-15). En la propia cuenta no se cambia rol ni estado.
import { Link, useParams } from 'react-router'
import { useSession } from '@/entities/session'
import { useUser } from '@/entities/user'
import { PasswordForm, UserEditForm } from '@/features/user-manage'
import { t } from '@/shared/i18n'
import { ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { Separator } from '@/shared/ui/separator'

export function UserEditPage() {
  const id = Number(useParams().id)
  const user = useUser(id)
  const session = useSession()

  if (user.isPending) return <LoadingBlock />
  if (user.isError) return <ErrorBlock error={user.error} onRetry={() => user.refetch()} />

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{t.user.editTitle}</h1>
          <p className="text-muted-foreground">{user.data.username}</p>
        </div>
        <Button asChild variant="outline" className="h-11 md:h-9">
          <Link to={ROUTES.users}>{t.user.back}</Link>
        </Button>
      </header>
      <UserEditForm
        user={user.data}
        isSelf={session.data?.id === user.data.id}
        allowSuperadmin={session.data?.role === 'superadmin'}
      />
      <Separator />
      <PasswordForm userId={user.data.id} />
    </div>
  )
}
