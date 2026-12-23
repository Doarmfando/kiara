// Borrar cliente con confirmación. Solo se muestra a S y A; el backend decide (BE-30).
import { Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import type { Customer } from '@/entities/customer'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { useDeleteCustomer } from '../api/mutations'

export function DeleteCustomer({ customer, onDeleted }: { customer: Customer; onDeleted: () => void }) {
  const remove = useDeleteCustomer(customer.id)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  const confirm = async () => {
    try {
      await remove.mutateAsync()
      setOpen(false)
      toast.success(t.customer.deleted)
      onDeleted()
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <section className="field-section flex max-w-xl flex-col gap-3">
      <h2 className="text-base font-semibold">{t.customer.dangerZone}</h2>
      <p className="text-sm text-muted-foreground">{t.customer.dangerText}</p>
      <Dialog open={open} onOpenChange={(next) => !remove.isPending && setOpen(next)}>
        <DialogTrigger asChild ref={triggerRef}>
          <Button variant="outline" className="h-11 md:h-8 self-start text-destructive not-disabled:hover:text-destructive">
            <Trash2 aria-hidden="true" />{t.customer.deleteAction}
          </Button>
        </DialogTrigger>
        <DialogContent onCloseAutoFocus={(event) => {
          if (triggerRef.current?.isConnected) return
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}>
          <DialogHeader>
            <DialogTitle>{t.customer.deleteTitle}</DialogTitle>
            <DialogDescription>{t.customer.deleteText}</DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm font-medium break-words">
            {customer.full_name} · {customer.phone}
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11 md:h-8" disabled={remove.isPending} onClick={() => setOpen(false)}>
              {t.customer.back}
            </Button>
            <Button type="button" variant="danger" className="h-11 md:h-8" disabled={remove.isPending} onClick={() => void confirm()}>
              {remove.isPending ? t.customer.deleting : t.customer.deleteConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
