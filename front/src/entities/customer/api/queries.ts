// Consultas de clientes (claves ['customers', ...] y ['customer', id]).
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, withQuery, type Page } from '@/shared/api'
import type { Customer, CustomerFilters } from '../model/types'

export const customerKeys = {
  all: ['customers'] as const,
  list: (filters: CustomerFilters) => ['customers', filters] as const,
  search: (q: string) => ['customers', q] as const,
  detail: (id: number) => ['customer', id] as const,
}

export function useCustomers(filters: CustomerFilters) {
  return useQuery({
    queryKey: customerKeys.list(filters),
    queryFn: () => api.get<Page<Customer>>(withQuery('/customers', filters)),
    placeholderData: keepPreviousData,
  })
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => api.get<Customer>(`/customers/${id}`),
  })
}

/** Búsqueda corta del formulario de alquiler, por nombre o teléfono. */
export function useCustomerSearch(q: string) {
  const text = q.trim()
  return useQuery({
    queryKey: customerKeys.search(text),
    queryFn: () => api.get<Page<Customer>>(withQuery('/customers', { q: text, page_size: 8 })),
    enabled: text.length >= 2,
    staleTime: 30_000,
  })
}
