// Forma comun de las listas paginadas de la API (API-06).
export type Page<T> = {
  items: T[]
  page: number
  page_size: number
  total: number
  total_pages: number
}
