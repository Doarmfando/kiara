// Inicio de la jornada en curso (SPEC-06): refresca cada 60 s y al volver a la pestana.
import { useQuery } from '@tanstack/react-query'
import type { Reservation } from '@/entities/reservation'
import { api } from '@/shared/api'

export type Dashboard = {
  date: string
  now: string
  journey_start: string
  journey_end: string
  reservations: Reservation[]
  free_slots: { date: string; start_time: string; end_time: string }[]
  totals: {
    count: number
    price_total: string
    paid_yape: string
    paid_cash: string
    balance_total: string
  }
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: () => api.get<Dashboard>('/dashboard/today'),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  })
}
