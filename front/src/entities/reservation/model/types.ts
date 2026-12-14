// Tipos de reservas, pagos y disponibilidad, alineados con docs/api/arquitectura/api.md (FE-06).

export type PaymentStatus = 'pending' | 'partial' | 'paid'
export type ReservationStatus = 'active' | 'cancelled'
export type PaymentMethod = 'yape' | 'cash'

export type UserRef = { id: number; full_name: string }

export type Payment = {
  id: number
  amount: string
  method: PaymentMethod
  paid_at: string
  created_by: UserRef
  is_voided: boolean
  voided_at: string | null
  void_reason: string | null
}

export type Reservation = {
  id: number
  court: { id: number; name: string }
  customer: { id: number; full_name: string; phone: string }
  date: string
  start_time: string
  end_time: string
  duration_minutes: number
  starts_at: string
  ends_at: string
  price: string
  paid_amount: string
  balance: string
  payment_status: PaymentStatus
  status: ReservationStatus
  is_finished: boolean
  notes: string | null
  cancel_reason: string | null
  created_by: UserRef
  created_at: string
}

export type ReservationDetail = Reservation & { payments: Payment[] }

export type Slot = {
  date: string
  start_time: string
  end_time: string
  is_free: boolean
  is_past: boolean
  max_free_minutes: number
  reservation: { id: number; customer_name: string; payment_status: PaymentStatus } | null
}

export type DayReservation = {
  id: number
  customer_name: string
  payment_status: PaymentStatus
  start_time: string
  end_time: string
  starts_at: string
  ends_at: string
}

export type Availability = {
  date: string
  court_id: number
  slot_minutes: number
  default_duration_minutes: number
  hourly_rate: string
  slots: Slot[]
  /** Reservas que tocan el dia y las de las 24 h siguientes, para revisar cruces pasada la medianoche. */
  reservations: DayReservation[]
}

export type ReservationFilters = {
  date_from?: string
  date_to?: string
  /** Solo S y A: todas las fechas. Para el trabajador la API siempre usa hoy (BE-29). */
  all_dates?: boolean
  status?: 'active' | 'cancelled' | 'all'
  payment_status?: PaymentStatus
  q?: string
  page?: number
}
