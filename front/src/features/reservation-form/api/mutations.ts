// Guardar una reserva: crear (POST) o editar (PATCH). Si al editar se registra un cliente nuevo,
// primero se crea el cliente (SPEC-03) y luego se cambia la reserva.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateReservationData, type ReservationDetail } from '@/entities/reservation'
import type { Customer } from '@/entities/customer'
import { api } from '@/shared/api'

type NewCustomer = { full_name: string; phone: string }

export type SaveInput = {
  customer: { id: number } | { new: NewCustomer }
  date: string
  start_time: string
  duration_minutes: number
  price: string
  notes: string | null
  initial_payment?: { amount: string; method: 'yape' | 'cash' }
}

async function save(id: number | undefined, input: SaveInput): Promise<ReservationDetail> {
  const { customer, ...rest } = input
  if (id === undefined) {
    const who = 'id' in customer ? { customer_id: customer.id } : { new_customer: customer.new }
    return api.post<ReservationDetail>('/reservations', { ...rest, ...who })
  }
  const customerId =
    'id' in customer ? customer.id : (await api.post<Customer>('/customers', customer.new)).id
  const { initial_payment: _ignored, ...changes } = rest
  return api.patch<ReservationDetail>(`/reservations/${id}`, { ...changes, customer_id: customerId })
}

export function useSaveReservation(id?: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: SaveInput) => save(id, input),
    onSuccess: (data) => invalidateReservationData(client, data.id),
  })
}
