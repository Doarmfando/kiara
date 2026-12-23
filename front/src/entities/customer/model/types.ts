// Cliente, como lo devuelve GET /api/customers (SPEC-03).
export type Customer = {
  id: number
  full_name: string
  phone: string
  notes: string | null
}

export type CustomerFilters = { q?: string; page?: number }
