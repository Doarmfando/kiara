// Registrar y anular pagos (SPEC-05). Ambos devuelven la reserva actualizada.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  invalidateReservationData,
  type PaymentMethod,
  type ReservationDetail,
} from '@/entities/reservation'
import { api } from '@/shared/api'

export function useAddPayment(reservationId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { amount: string; method: PaymentMethod }) =>
      api.post<ReservationDetail>(`/reservations/${reservationId}/payments`, body),
    onSuccess: () => invalidateReservationData(client, reservationId),
  })
}

export function useVoidPayment(reservationId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: number; reason: string }) =>
      api.post<ReservationDetail>(`/payments/${paymentId}/void`, { reason }),
    onSuccess: () => invalidateReservationData(client, reservationId),
  })
}
