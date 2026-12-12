// Diálogo de personalización y acciones sobre el PNG local.
import { Copy, Download, LoaderCircle, Share2 } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'
import { Switch } from '@/shared/ui/switch'
import { canCopyTicket, canShareTicket, copyTicket, downloadTicket, shareTicket } from '../lib/share-ticket-image'
import { reservationTicket, ticketDescription, type TicketReservation } from '../model/reservation-ticket'
import { useTicketImage } from '../model/use-ticket-image'

const copy = t.shareReservation

function TicketOption({ label, checked, disabled, onChange }: {
  label: string
  checked: boolean
  disabled: boolean
  onChange: (value: boolean) => void
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-sm font-medium hover:bg-accent has-[:disabled]:cursor-not-allowed">
      <span>{label}</span>
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </label>
  )
}

function TicketBody({ reservation }: { reservation: TicketReservation }) {
  const [showName, setShowName] = useState(true)
  const [showPayment, setShowPayment] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const actionInProgress = useRef(false)
  const ticket = useMemo(() => reservationTicket(reservation, { showName, showPayment }), [reservation, showName, showPayment])
  const image = useTicketImage(ticket, attempt)
  const canShare = image.state === 'ready' && canShareTicket(image.file)
  const canCopy = canCopyTicket()
  const disabled = busy || image.state !== 'ready'

  async function send(action: 'share' | 'copy') {
    if (image.state !== 'ready' || actionInProgress.current) return
    actionInProgress.current = true
    setBusy(true)
    try {
      if (action === 'share') {
        await shareTicket(image.file)
      } else {
        await copyTicket(image.file)
        toast.success(copy.copied)
      }
    } catch (error) {
      if (action !== 'share' || !(error instanceof Error && error.name === 'AbortError')) {
        toast.error(action === 'share' ? copy.shareError : copy.copyError)
      }
    } finally {
      actionInProgress.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:px-5">
        <div className="flex flex-col rounded-lg border px-2">
          <TicketOption label={copy.showName} checked={showName} disabled={busy} onChange={setShowName} />
          <TicketOption label={copy.showPayment} checked={showPayment} disabled={busy} onChange={setShowPayment} />
        </div>
        {image.state === 'ready' ? (
          <div className="grid place-items-center rounded-xl bg-muted p-2">
            <img
              src={image.url}
              alt={ticketDescription(ticket)}
              className="block max-h-[47dvh] max-w-full object-contain sm:max-h-[54dvh]"
            />
          </div>
        ) : image.state === 'error' ? (
          <div role="alert" className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl bg-muted p-4 text-center">
            <p>{copy.generateError}</p>
            <Button variant="outline" className="h-11" onClick={() => setAttempt((value) => value + 1)}>{t.system.retry}</Button>
          </div>
        ) : (
          <div role="status" className="flex min-h-36 items-center justify-center gap-2 rounded-xl bg-muted px-4 text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
            {copy.loading}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 border-t p-3 sm:px-5">
        {canShare && (
          <Button className="h-11 w-full sm:w-auto" disabled={disabled} onClick={() => void send('share')}>
            <Share2 aria-hidden="true" />{copy.share}
          </Button>
        )}
        <Button
          className="h-11 flex-1 sm:flex-none" variant={canShare ? 'outline' : 'default'} disabled={disabled}
          onClick={(event) => {
            if (event.detail > 1 || actionInProgress.current || image.state !== 'ready') return
            downloadTicket(image.file, image.url)
          }}
        >
          <Download aria-hidden="true" />{copy.download}
        </Button>
        {canCopy && (
          <Button className="h-11 flex-1 sm:flex-none" variant="outline" disabled={disabled} onClick={() => void send('copy')}>
            <Copy aria-hidden="true" />{copy.copy}
          </Button>
        )}
      </div>
    </>
  )
}

export function ShareReservationDialog({ reservation }: { reservation: TicketReservation }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 text-primary not-disabled:hover:bg-primary-subtle not-disabled:hover:text-primary">
          <Share2 aria-hidden="true" />{copy.open}
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-14 sm:px-5 sm:pr-14">
          <DialogTitle className="text-lg leading-tight font-semibold">{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        {open && <TicketBody reservation={reservation} />}
      </DialogContent>
    </Dialog>
  )
}
