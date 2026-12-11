// Usuarios: lista con busqueda y estado en la URL; en movil la tabla se desplaza sola (SPEC-15).
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useUsers } from '@/entities/user'
import { t } from '@/shared/i18n'
import { paths, ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

export function UsersPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const activeParam = params.get('is_active')
  const isActive = activeParam === 'true' || activeParam === 'false' ? activeParam : undefined
  const page = Math.max(1, Number(params.get('page')) || 1)
  const users = useUsers({ q: q || undefined, is_active: isActive, page })
  const [search, setSearch] = useState(q)
  const columns = t.user.columns

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t.user.listTitle}</h1>
        <Button asChild className="h-11 md:h-9">
          <Link to={ROUTES.userNew}>{t.user.newAction}</Link>
        </Button>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            update('q', search.trim())
          }}
        >
          <FormField id="users-q" label={t.user.search}>
            <Input id="users-q" type="search" className="h-11 md:h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </FormField>
        </form>
        <FormField id="users-active" label={t.user.statusFilter}>
          <NativeSelect
            id="users-active"
            className="w-full [&_select]:h-11 md:[&_select]:h-9"
            value={isActive ?? ''}
            onChange={(e) => update('is_active', e.target.value)}
          >
            <NativeSelectOption value="">{t.user.all}</NativeSelectOption>
            <NativeSelectOption value="true">{t.user.activeOptions.true}</NativeSelectOption>
            <NativeSelectOption value="false">{t.user.activeOptions.false}</NativeSelectOption>
          </NativeSelect>
        </FormField>
      </div>

      {users.isPending ? (
        <LoadingBlock />
      ) : users.isError ? (
        <ErrorBlock error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyBlock text={t.user.empty} />
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{columns.name}</TableHead>
                <TableHead>{columns.username}</TableHead>
                <TableHead>{columns.role}</TableHead>
                <TableHead>{columns.status}</TableHead>
                <TableHead className="sr-only">{columns.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.data.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.full_name}</TableCell>
                  <TableCell>{item.username}</TableCell>
                  <TableCell>{t.nav.roles[item.role]}</TableCell>
                  <TableCell>{item.is_active ? t.user.active : t.user.inactive}</TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button asChild variant="ghost" size="icon" className="size-11 md:size-9">
                          <Link to={paths.userEdit(item.id)} aria-label={t.user.editLabel(item.full_name)}>
                            <Pencil aria-hidden="true" />
                          </Link>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{t.user.edit}</TooltipContent>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
