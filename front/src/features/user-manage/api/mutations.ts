// Crear, editar y cambiar contrasena de usuarios (SPEC-02). Invalida ['users'] y ['user', id].
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userKeys, type ManagedUser, type UserRole } from '@/entities/user'
import { api } from '@/shared/api'

export type CreateUserInput = {
  username: string
  full_name: string
  role: UserRole
  password: string
}
export type UpdateUserInput = { full_name?: string; role?: UserRole; is_active?: boolean }

export function useCreateUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateUserInput) => api.post<ManagedUser>('/users', body),
    onSuccess: () => client.invalidateQueries({ queryKey: userKeys.all }),
  })
}

export function useUpdateUser(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateUserInput) => api.patch<ManagedUser>(`/users/${id}`, body),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: userKeys.all }),
        client.invalidateQueries({ queryKey: userKeys.detail(id) }),
      ]),
  })
}

export function useSetPassword(id: number) {
  return useMutation({
    mutationFn: (password: string) => api.post<void>(`/users/${id}/password`, { password }),
  })
}
