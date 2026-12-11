// Busqueda de clientes por nombre o telefono (clave ['customers', q]).
import { useQuery } from '@tanstack/react-query'
import { api, withQuery, type Page } from '@/shared/api'
import type { Customer } from '../model/types'

export function useCustomerSearch(q: string) {
  const text = q.trim()
  return useQuery({
    queryKey: ['customers', text],
    queryFn: () => api.get<Page<Customer>>(withQuery('/customers', { q: text, page_size: 8 })),
    enabled: text.length >= 2,
    staleTime: 30_000,
  })
}
