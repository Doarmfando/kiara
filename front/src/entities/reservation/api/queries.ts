// Consultas de reservas y disponibilidad con sus claves (datos.md).
import { keepPreviousData, useQuery, type QueryClient } from '@tanstack/react-query'
import { api, withQuery, type Page } from '@/shared/api'
import type { Availability, Reservation, ReservationDetail, ReservationFilters } from '../model/types'

export const reservationKeys = {
  all: ['reservations'] as const,
  list: (filters: ReservationFilters) => ['reservations', filters] as const,
  detail: (id: number) => ['reservation', id] as const,
  availability: (date: string) => ['availability', date] as const,
  dashboard: ['dashboard'] as const,
}

export function useReservations(filters: ReservationFilters) {
  return useQuery({
    queryKey: reservationKeys.list(filters),
    queryFn: () => api.get<Page<Reservation>>(withQuery('/reservations', filters)),
    placeholderData: keepPreviousData,
  })
}

export function useReservation(id: number) {
  return useQuery({
    queryKey: reservationKeys.detail(id),
    queryFn: () => api.get<ReservationDetail>(`/reservations/${id}`),
  })
}

export function useAvailability(date: string) {
  return useQuery({
    queryKey: reservationKeys.availability(date),
    queryFn: () => api.get<Availability>(withQuery('/availability', { date })),
    enabled: /^\d{4}-\d{2}-\d{2}$/.test(date),
  })
}

/** Tras crear, editar o anular una reserva, o registrar o anular un pago (datos.md). */
export function invalidateReservationData(client: QueryClient, id?: number): Promise<unknown> {
  return Promise.all([
    client.invalidateQueries({ queryKey: reservationKeys.all }),
    client.invalidateQueries({ queryKey: ['availability'] }),
    client.invalidateQueries({ queryKey: reservationKeys.dashboard }),
    id === undefined
      ? Promise.resolve()
      : client.invalidateQueries({ queryKey: reservationKeys.detail(id) }),
  ])
}
