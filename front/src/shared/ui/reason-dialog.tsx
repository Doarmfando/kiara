// Dialogo de confirmacion que exige un motivo (anular reserva o pago). El foco vuelve al boton.
import { useState, type ReactNode } from 'react'
import { t } from '@/shared/i18n'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import { FormField, fieldA11y } from './form-field'
import { Textarea } from './textarea'

type Props = {
  trigger: ReactNode
  title: string
  text: string
  confirm: string
  pending: boolean
  onConfirm: (reason: string, close: () => void) => void
}

export function ReasonDialog({ trigger, title, text, confirm, pending, onConfirm }: Props) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string>()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const value = reason.trim()
    if (value.length < 3) return setError(t.reservation.reasonRequired)
    onConfirm(value, () => {
      setOpen(false)
      setReason('')
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setError(undefined)
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{text}</DialogDescription>
          </DialogHeader>
          <FormField id="reason" label={t.reservation.cancelReasonLabel} error={error}>
            <Textarea
              {...fieldA11y('reason', error)}
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11 md:h-9" onClick={() => setOpen(false)}>
              {t.reservation.close}
            </Button>
            <Button type="submit" variant="destructive" className="h-11 md:h-9" disabled={pending}>
              {confirm}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
