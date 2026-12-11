// Boton "Anular" con motivo obligatorio (SPEC-14 CA-04). El backend decide si se puede (DA-07).
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { invalidateReservationData, type ReservationDetail } from '@/entities/reservation'
import { api, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { ReasonDialog } from '@/shared/ui/reason-dialog'

export function CancelReservation({ reservationId }: { reservationId: number }) {
  const client = useQueryClient()
  const cancel = useMutation({
    mutationFn: (reason: string) =>
      api.post<ReservationDetail>(`/reservations/${reservationId}/cancel`, { reason }),
    onSuccess: () => invalidateReservationData(client, reservationId),
  })

  return (
    <ReasonDialog
      trigger={
        <Button variant="destructive" className="h-11 md:h-9">
          {t.reservation.cancel}
        </Button>
      }
      title={t.reservation.cancelTitle}
      text={t.reservation.cancelText}
      confirm={t.reservation.cancelConfirm}
      pending={cancel.isPending}
      onConfirm={(reason, close) =>
        cancel.mutate(reason, {
          onSuccess: () => {
            close()
            toast.success(t.reservation.cancelled)
          },
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
    />
  )
}
