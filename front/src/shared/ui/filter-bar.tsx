// Barra de filtros de las listas (Alquileres y Clientes): una sola fila que se parte sola si no
// entra, buscador de ancho fijo en pantallas amplias y "Limpiar filtros" cuando hay algo filtrado.
// Todos los filtros van como hijos directos de la fila: un grupo anidado de ancho automatico se
// partia por dentro (2026-12-13).
import { RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from './button'
import { FormField } from './form-field'
import { SearchInput } from './search-input'

export function FilterBar({ children, onReset }: { children: ReactNode; onReset?: () => void }) {
  return (
    <div className="surface flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-end gap-3">{children}</div>
      {onReset && (
        <Button data-clear-filters type="button" variant="ghost" className="h-11 w-fit text-primary md:h-8" onClick={onReset}>
          <RotateCcw aria-hidden="true" />{t.reservation.clearFilters}
        </Button>
      )}
    </div>
  )
}

type SearchProps = {
  id: string
  label: string
  value: string
  onSubmit: (query: string) => void
  className?: string
}

/** Buscador con botón "Buscar"; también busca al salir del campo. Usar con `key={value}`. */
export function SearchFilter({ id, label, value, onSubmit, className }: SearchProps) {
  const [draft, setDraft] = useState(value)
  return (
    <div className={cn('min-w-0 basis-full @3xl:basis-80', className)}>
      <form role="search" className="min-w-0" onSubmit={(event) => {
        event.preventDefault()
        onSubmit(draft.trim())
      }}>
        <FormField id={id} label={label}>
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <SearchInput
                id={id} className="h-11 md:h-8" value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={(event) => {
                  if (event.relatedTarget?.closest('[data-clear-filters]')) return
                  if (draft.trim() !== value) onSubmit(draft.trim())
                }}
              />
            </div>
            <Button type="submit" variant="outline" className="h-11 md:h-8">{t.reservation.searchAction}</Button>
          </div>
        </FormField>
      </form>
    </div>
  )
}
