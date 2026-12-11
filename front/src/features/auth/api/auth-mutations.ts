// Escrituras de sesion: iniciar y cerrar (SPEC-01, SPEC-12).
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sessionKeys, type SessionUser } from '@/entities/session'
import { api } from '@/shared/api'

export type LoginInput = { username: string; password: string }

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<SessionUser>('/auth/login', input),
    onSuccess: (user) => {
      queryClient.setQueryData(sessionKeys.me, user)
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout'),
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(sessionKeys.me, null)
    },
  })
}
