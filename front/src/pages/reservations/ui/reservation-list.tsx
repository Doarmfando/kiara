// Tabla en áreas amplias y lista compacta con el mismo acceso al detalle.
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { PaymentStatusText, ReservationStatusBadge, type Reservation } from '@/entities/reservation'
import { t } from '@/shared/i18n'
import { paths } from '@/shared/config/routes'
import { formatShortDate, formatTimeRange } from '@/shared/lib/dates'
import { formatMoney, toCents } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

const columns = t.reservation.columns

export function ReservationList({ items, returnTo }: { items: Reservation[]; returnTo: string }) {
  return (
    <div className="surface">
      <ul className="divide-y @5xl:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={paths.reservation(item.id)} state={{ returnTo }}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-lg px-4 py-3 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"
            >
              <span className="min-w-0 text-xs text-muted-foreground tabular-nums">
                {formatShortDate(item.date)} · {formatTimeRange(item.start_time, item.end_time, item.date, item.ends_at)}
              </span>
              <ChevronRight aria-hidden="true" className="row-span-3 size-4 text-muted-foreground" />
              <span className="min-w-0 break-words text-sm font-semibold">{item.customer.full_name}</span>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <PaymentStatusText status={item.payment_status} />
                <ReservationStatusBadge status={item.status} finished={item.is_finished} />
              </div>
              <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                <span>{columns.price} <strong className="font-semibold text-foreground">{formatMoney(item.price)}</strong></span>
                {toCents(item.balance) > 0 && <span>{t.reservation.balance} <strong className="font-semibold text-pending-ink">{formatMoney(item.balance)}</strong></span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden @5xl:block">
        {/* table-fixed: las columnas se reparten el ancho por igual; solo "Acciones" tiene ancho propio.
            Títulos y datos van centrados para que cada título quede sobre su columna. */}
        <Table className="table-fixed">
          <TableHeader className="bg-muted/55">
            <TableRow>
              <TableHead className="rounded-tl-xl">{columns.date}</TableHead>
              <TableHead>{columns.time}</TableHead>
              <TableHead>{columns.customer}</TableHead>
              <TableHead>{columns.phone}</TableHead>
              <TableHead>{columns.price}</TableHead>
              <TableHead>{t.reservation.balance}</TableHead>
              <TableHead>{columns.paymentStatus}</TableHead>
              <TableHead>{columns.status}</TableHead>
              <TableHead className="w-24 rounded-tr-xl">{columns.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="tabular-nums">{formatShortDate(item.date)}</TableCell>
                <TableCell className="whitespace-normal font-medium tabular-nums">{formatTimeRange(item.start_time, item.end_time, item.date, item.ends_at)}</TableCell>
                <TableCell className="truncate font-medium" title={item.customer.full_name}>{item.customer.full_name}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{item.customer.phone}</TableCell>
                <TableCell className="font-medium tabular-nums">{formatMoney(item.price)}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{formatMoney(item.balance)}</TableCell>
                <TableCell><PaymentStatusText status={item.payment_status} /></TableCell>
                <TableCell><ReservationStatusBadge status={item.status} finished={item.is_finished} /></TableCell>
                <TableCell>
                  <Button asChild variant="ghost" className="h-11 md:h-8 text-primary">
                    <Link to={paths.reservation(item.id)} state={{ returnTo }} aria-label={t.reservation.viewCustomer(item.customer.full_name)}>
                      {t.reservation.view}<ChevronRight aria-hidden="true" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
