// Usuarios con filtros y una acción Editar visible en todos los tamaños.
import { ChevronLeft, ChevronRight, CircleCheck, CircleMinus, Pencil, Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useUsers, type ManagedUser } from '@/entities/user'
import { t } from '@/shared/i18n'
import { paths, ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { InitialsAvatar } from '@/shared/ui/initials-avatar'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { PageHeader } from '@/shared/ui/page-header'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '@/shared/ui/page-state'
import { SearchInput } from '@/shared/ui/search-input'
import { StatusBadge } from '@/shared/ui/status-badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

function UserState({ user }: { user: ManagedUser }) {
  return user.is_active
    ? <StatusBadge tone="paid" icon={CircleCheck}>{t.user.active}</StatusBadge>
    : <StatusBadge tone="cancelled" icon={CircleMinus}>{t.user.inactive}</StatusBadge>
}

function EditUser({ user }: { user: ManagedUser }) {
  return (
    <Button asChild variant="ghost" className="h-11 text-primary">
      <Link to={paths.userEdit(user.id)} aria-label={t.user.editLabel(user.full_name)}>
        <Pencil aria-hidden="true" />{t.user.edit}
      </Link>
    </Button>
  )
}

function UserSearch({ query, onSearch }: { query: string; onSearch: (value: string) => void }) {
  const [search, setSearch] = useState(query)
  return (
    <form role="search" className="min-w-0" onSubmit={(event) => {
      event.preventDefault()
      onSearch(search.trim())
    }}>
      <FormField id="users-q" label={t.user.search}>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">
            <SearchInput id="users-q" className="h-11" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Button type="submit" variant="outline" className="h-11">{t.reservation.searchAction}</Button>
        </div>
      </FormField>
    </form>
  )
}

export function UsersPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const activeParam = params.get('is_active')
  const isActive = activeParam === 'true' || activeParam === 'false' ? activeParam : undefined
  const page = Math.max(1, Number(params.get('page')) || 1)
  const users = useUsers({ q: q || undefined, is_active: isActive, page })
  const columns = t.user.columns

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (key !== 'page') next.delete('page')
    if (value && (key !== 'page' || value !== '1')) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const pages = users.data?.total_pages ?? 0

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t.user.listTitle} actions={
        <Button asChild className="h-11 px-4"><Link to={ROUTES.userNew}><Plus aria-hidden="true" />{t.user.newAction}</Link></Button>
      } />

      <div className="surface grid max-w-full gap-3 p-4 sm:grid-cols-[minmax(0,27rem)_minmax(9rem,12rem)]">
        <UserSearch key={q} query={q} onSearch={(value) => update('q', value)} />
        <FormField id="users-active" label={t.user.statusFilter}>
          <NativeSelect id="users-active" className="w-full [&_select]:h-11" value={isActive ?? ''} onChange={(event) => update('is_active', event.target.value)}>
            <NativeSelectOption value="">{t.user.all}</NativeSelectOption>
            <NativeSelectOption value="true">{t.user.activeOptions.true}</NativeSelectOption>
            <NativeSelectOption value="false">{t.user.activeOptions.false}</NativeSelectOption>
          </NativeSelect>
        </FormField>
      </div>

      {users.isPending ? <LoadingBlock /> : users.isError ? (
        <ErrorBlock error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyBlock title={t.user.emptyTitle} text={t.user.empty} icon={Users} />
      ) : (
        <div className="surface">
          <ul className="divide-y @3xl:hidden">
            {users.data.items.map((user) => (
              <li key={user.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 px-3 py-3.5 sm:px-4">
                <InitialsAvatar name={user.full_name} />
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{user.full_name}</p>
                  <p className="mt-0.5 break-words text-xs text-muted-foreground">{user.username}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">{t.nav.roles[user.role]}</span><UserState user={user} />
                  </div>
                </div>
                <EditUser user={user} />
              </li>
            ))}
          </ul>
          <div className="hidden @3xl:block">
            <Table>
              <TableHeader className="bg-muted/55">
                <TableRow>
                  <TableHead className="rounded-tl-xl">{columns.name}</TableHead>
                  <TableHead>{columns.username}</TableHead><TableHead>{columns.role}</TableHead>
                  <TableHead>{columns.status}</TableHead><TableHead className="rounded-tr-xl text-right">{columns.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data.items.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="whitespace-normal">
                      <div className="flex items-center gap-2.5"><InitialsAvatar name={user.full_name} /><span className="break-words font-medium">{user.full_name}</span></div>
                    </TableCell>
                    <TableCell className="max-w-48 break-words whitespace-normal text-muted-foreground">{user.username}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.nav.roles[user.role]}</TableCell>
                    <TableCell><UserState user={user} /></TableCell>
                    <TableCell className="text-right"><EditUser user={user} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
      {pages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-2" aria-label={t.reservation.pageOf(page, pages)}>
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => update('page', String(page - 1))}>
            <ChevronLeft aria-hidden="true" />{t.reservation.previous}
          </Button>
          <span className="text-xs text-muted-foreground">{t.reservation.pageOf(page, pages)}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => update('page', String(page + 1))}>
            {t.reservation.next}<ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  )
}
