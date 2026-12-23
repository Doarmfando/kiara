// Crear, editar y borrar clientes (SPEC-03, BE-30). Editar refresca también los alquileres,
// que muestran el nombre y el teléfono del cliente.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { customerKeys, type Customer } from '@/entities/customer'
import { invalidateReservationData } from '@/entities/reservation'
import { api } from '@/shared/api'

export type CustomerInput = { full_name: string; phone: string; notes: string }

export function useCreateCustomer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerInput) => api.post<Customer>('/customers', body),
    onSuccess: () => client.invalidateQueries({ queryKey: customerKeys.all }),
  })
}

export function useUpdateCustomer(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerInput) => api.patch<Customer>(`/customers/${id}`, body),
    onSuccess: (customer) => {
      client.setQueryData(customerKeys.detail(id), customer)
      return Promise.all([
        client.invalidateQueries({ queryKey: customerKeys.all }),
        client.invalidateQueries({ queryKey: ['reservation'] }),
        invalidateReservationData(client),
      ])
    },
  })
}

export function useDeleteCustomer(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete<void>(`/customers/${id}`),
    onSuccess: () => {
      client.removeQueries({ queryKey: customerKeys.detail(id) })
      return client.invalidateQueries({ queryKey: customerKeys.all })
    },
  })
}
