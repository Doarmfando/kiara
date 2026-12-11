// Consultas de usuarios (claves ['users', filtros] y ['user', id]).
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, withQuery, type Page } from '@/shared/api'
import type { ManagedUser, UserFilters } from '../model/types'

export const userKeys = {
  all: ['users'] as const,
  list: (filters: UserFilters) => ['users', filters] as const,
  detail: (id: number) => ['user', id] as const,
}

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => api.get<Page<ManagedUser>>(withQuery('/users', filters)),
    placeholderData: keepPreviousData,
  })
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => api.get<ManagedUser>(`/users/${id}`),
  })
}
