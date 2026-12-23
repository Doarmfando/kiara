// Alta de cliente fuera del formulario de alquiler (SPEC-17).
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { CustomerCreateForm } from '@/features/customer-manage'
import { ROUTES } from '@/shared/config/routes'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'

export function CustomerNewPage() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.customer.newTitle} actions={
        <Button asChild variant="outline" className="h-11 md:h-8"><Link to={ROUTES.customers}><ArrowLeft aria-hidden="true" />{t.customer.back}</Link></Button>
      } />
      <CustomerCreateForm onSaved={() => navigate(ROUTES.customers, { replace: true })} />
    </div>
  )
}
