// Reservas del listado: tabla en escritorio y filas planas en movil (SPEC-14). Sin sumas (DA-11).
import { Link } from 'react-router'
import { PaymentStatusText, type Reservation } from '@/entities/reservation'
import { t } from '@/shared/i18n'
import { paths } from '@/shared/config/routes'
import { formatShortDate } from '@/shared/lib/dates'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

const columns = t.reservation.columns

export function ReservationList({ items }: { items: Reservation[] }) {
  return (
    <>
      <ul className="flex flex-col divide-y rounded-lg border md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={paths.reservation(item.id)}
              className="flex min-h-11 flex-col gap-1 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="font-medium tabular-nums">
                {`${formatShortDate(item.date)} · ${item.start_time} - ${item.end_time}`}
              </span>
              <span className="truncate">{item.customer.full_name}</span>
              <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                <PaymentStatusText status={item.payment_status} />
                {item.status === 'cancelled' && <span>{t.reservation.status.cancelled}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{columns.date}</TableHead>
              <TableHead>{columns.time}</TableHead>
              <TableHead>{columns.customer}</TableHead>
              <TableHead>{columns.phone}</TableHead>
              <TableHead className="text-right">{columns.price}</TableHead>
              <TableHead>{columns.paymentStatus}</TableHead>
              <TableHead>{columns.status}</TableHead>
              <TableHead className="sr-only">{columns.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="tabular-nums">{formatShortDate(item.date)}</TableCell>
                <TableCell className="tabular-nums">{`${item.start_time} - ${item.end_time}`}</TableCell>
                <TableCell className="max-w-56 truncate">{item.customer.full_name}</TableCell>
                <TableCell className="tabular-nums">{item.customer.phone}</TableCell>
                <TableCell className="text-right tabular-nums">{formatMoney(item.price)}</TableCell>
                <TableCell>
                  <PaymentStatusText status={item.payment_status} />
                </TableCell>
                <TableCell>{t.reservation.status[item.status]}</TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link to={paths.reservation(item.id)}>{t.reservation.view}</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
