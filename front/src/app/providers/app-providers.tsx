// Proveedores globales: TanStack Query, tooltips y avisos. Un 401 en cualquier peticion cierra la sesion.
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { sessionKeys } from '@/entities/session'
import { ApiError } from '@/shared/api'
import { TooltipProvider } from '@/shared/ui/tooltip'

function onApiError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    // Sin sesion: el guard de rutas lleva a /login?next=... (rutas.md).
    queryClient.setQueryData(sessionKeys.me, null)
  }
}

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: onApiError }),
  mutationCache: new MutationCache({ onError: onApiError }),
  defaultOptions: {
    queries: {
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
    },
  },
})

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {children}
        <Toaster position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  )
}
