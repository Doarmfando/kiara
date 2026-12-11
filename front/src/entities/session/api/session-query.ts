// Lectura de la sesion actual. `null` significa "sin sesion" (401), no un error.
import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from '@/shared/api'
import type { SessionUser } from '../model/types'

export const sessionKeys = {
  me: ['me'] as const,
}

async function fetchSession(): Promise<SessionUser | null> {
  try {
    return await api.get<SessionUser>('/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }
    throw error
  }
}

export function useSession() {
  return useQuery({
    queryKey: sessionKeys.me,
    queryFn: fetchSession,
    staleTime: Infinity,
    retry: false,
  })
}
