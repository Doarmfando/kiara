// Dialogo de confirmacion que exige un motivo (anular reserva o pago). El foco vuelve al boton.
import { Ban } from 'lucide-react'
import { useId, useRef, useState, type ReactNode } from 'react'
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
  target?: string
  text: string
  confirm: string
  pending: boolean
  onConfirm: (reason: string, close: () => void) => void
}

export function ReasonDialog({ trigger, title, text, target, confirm, pending, onConfirm }: Props) {
  const fieldId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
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
        if (pending && !next) return
        setOpen(next)
        setError(undefined)
        if (!next) setReason('')
      }}
    >
      <DialogTrigger asChild ref={triggerRef}>{trigger}</DialogTrigger>
      <DialogContent onCloseAutoFocus={(event) => {
        if (triggerRef.current?.isConnected) return
        event.preventDefault()
        document.getElementById('main-content')?.focus()
      }}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <span className="mb-1 grid size-10 place-items-center rounded-lg bg-pending-surface text-pending-ink"><Ban aria-hidden="true" className="size-5" /></span>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{text}</DialogDescription>
          </DialogHeader>
          {target && <p className="rounded-lg bg-muted px-3 py-2 text-sm font-medium break-words">{target}</p>}
          <FormField id={fieldId} label={t.reservation.cancelReasonLabel} error={error}>
            <Textarea
              {...fieldA11y(fieldId, error)}
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" disabled={pending} onClick={() => {
              setOpen(false)
              setReason('')
            }}>
              {t.reservation.back}
            </Button>
            <Button type="submit" variant="danger" className="h-11" disabled={pending}>
              {confirm}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
