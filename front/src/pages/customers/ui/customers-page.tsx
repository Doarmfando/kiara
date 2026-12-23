// Clientes con la misma barra de filtros de Alquileres y una acción Editar visible en todos los
// tamaños (SPEC-17).
import { ChevronLeft, ChevronRight, Contact, Pencil, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { useCustomers, type Customer } from '@/entities/customer'
import { t } from '@/shared/i18n'
import { paths, ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { FilterBar, SearchFilter } from '@/shared/ui/filter-bar'
import { PageHeader } from '@/shared/ui/page-header'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

function EditCustomer({ customer }: { customer: Customer }) {
  return (
    <Button asChild variant="ghost" className="h-11 md:h-8 text-primary">
      <Link to={paths.customerEdit(customer.id)} aria-label={t.customer.editLabel(customer.full_name)}>
        <Pencil aria-hidden="true" />{t.customer.edit}
      </Link>
    </Button>
  )
}

function Notes({ customer }: { customer: Customer }) {
  return customer.notes
    ? <span className="line-clamp-2 break-words">{customer.notes}</span>
    : <span className="text-muted-foreground/70">{t.customer.noNotes}</span>
}

export function CustomersPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const customers = useCustomers({ q: q || undefined, page })
  const columns = t.customer.columns

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (key !== 'page') next.delete('page')
    if (value && (key !== 'page' || value !== '1')) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const pages = customers.data?.total_pages ?? 0
  const filtered = Boolean(q)
  const reset = () => update('q', '')

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.customer.listTitle} actions={
        <Button asChild className="h-11 md:h-8 px-4"><Link to={ROUTES.customerNew}><Plus aria-hidden="true" />{t.customer.newAction}</Link></Button>
      } />

      <FilterBar onReset={filtered ? reset : undefined}>
        <SearchFilter key={q} id="customers-q" label={t.customer.search} value={q} onSubmit={(value) => update('q', value)} />
      </FilterBar>

      {customers.isPending ? <LoadingBlock /> : customers.isError ? (
        <ErrorBlock error={customers.error} onRetry={() => customers.refetch()} />
      ) : customers.data.items.length === 0 ? (
        <EmptyBlock
          title={filtered ? t.customer.filteredTitle : t.customer.emptyTitle}
          text={filtered ? t.customer.filteredEmpty : t.customer.empty}
          icon={filtered ? Search : Contact}
          action={filtered && <Button variant="outline" onClick={reset}>{t.reservation.clearFilters}</Button>}
        />
      ) : (
        <div className="surface">
          <ul className="divide-y @3xl:hidden">
            {customers.data.items.map((customer) => (
              <li key={customer.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 px-3 py-3 sm:px-4">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{customer.full_name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">{customer.phone}</p>
                  {customer.notes && <p className="mt-1.5 line-clamp-2 break-words text-xs text-muted-foreground">{customer.notes}</p>}
                </div>
                <EditCustomer customer={customer} />
              </li>
            ))}
          </ul>
          <div className="hidden @3xl:block">
            {/* Columnas del mismo ancho y centradas, como en Usuarios. */}
            <Table className="table-fixed">
              <TableHeader className="bg-muted/55">
                <TableRow>
                  <TableHead className="rounded-tl-xl">{columns.name}</TableHead>
                  <TableHead>{columns.phone}</TableHead><TableHead>{columns.notes}</TableHead>
                  <TableHead className="rounded-tr-xl">{columns.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.data.items.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="break-words whitespace-normal font-medium">{customer.full_name}</TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">{customer.phone}</TableCell>
                    <TableCell className="whitespace-normal text-sm text-muted-foreground"><Notes customer={customer} /></TableCell>
                    <TableCell><EditCustomer customer={customer} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
      {pages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-2" aria-label={t.reservation.pageOf(page, pages)}>
          <Button variant="outline" className="h-11 md:h-8" disabled={page <= 1} onClick={() => update('page', String(page - 1))}>
            <ChevronLeft aria-hidden="true" />{t.reservation.previous}
          </Button>
          <span className="text-xs text-muted-foreground">{t.reservation.pageOf(page, pages)}</span>
          <Button variant="outline" className="h-11 md:h-8" disabled={page >= pages} onClick={() => update('page', String(page + 1))}>
            {t.reservation.next}<ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  )
}
