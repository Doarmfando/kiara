// Editar cliente; borrar solo para superadmin y administrador (SPEC-17, BE-30).
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { useCustomer } from '@/entities/customer'
import { useSession } from '@/entities/session'
import { CustomerEditForm, DeleteCustomer } from '@/features/customer-manage'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'

export function CustomerEditPage() {
  const id = Number(useParams().id)
  const customer = useCustomer(id)
  const session = useSession()
  const navigate = useNavigate()
  if (customer.isPending) return <LoadingBlock />
  if (customer.isError) return <ErrorBlock error={customer.error} onRetry={() => customer.refetch()} />

  const role = session.data?.role
  const canDelete = role === 'superadmin' || role === 'admin'

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.customer.editTitle} description={customer.data.full_name} actions={
        <Button asChild variant="outline" className="h-11 md:h-8"><Link to={ROUTES.customers}><ArrowLeft aria-hidden="true" />{t.customer.back}</Link></Button>
      } />
      <CustomerEditForm customer={customer.data} />
      {canDelete && (
        <DeleteCustomer customer={customer.data} onDeleted={() => navigate(ROUTES.customers, { replace: true })} />
      )}
    </div>
  )
}
