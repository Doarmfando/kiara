// Boton "Anular" con motivo obligatorio (SPEC-14 CA-04). El backend decide si se puede (DA-07).
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { invalidateReservationData, type ReservationDetail } from '@/entities/reservation'
import { api, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { ReasonDialog } from '@/shared/ui/reason-dialog'

export function CancelReservation({ reservationId, target }: { reservationId: number; target: string }) {
  const client = useQueryClient()
  const cancel = useMutation({
    mutationFn: (reason: string) =>
      api.post<ReservationDetail>(`/reservations/${reservationId}/cancel`, { reason }),
    onSuccess: () => invalidateReservationData(client, reservationId),
  })

  return (
    <ReasonDialog
      trigger={
        <Button variant="ghost" className="h-11 md:h-8 text-destructive not-disabled:hover:text-destructive">
          {t.reservation.voidReservation}
        </Button>
      }
      title={t.reservation.cancelTitle}
      text={t.reservation.cancelText}
      target={target}
      confirm={t.reservation.cancelConfirm}
      pending={cancel.isPending}
      onConfirm={async (reason, close) => {
        try {
          await cancel.mutateAsync(reason)
          close()
          toast.success(t.reservation.cancelled)
        } catch (error) {
          toast.error(errorMessage(error))
        }
      }}
    />
  )
}
