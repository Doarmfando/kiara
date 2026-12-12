// Buscador con icono y espacio reservado para escribir.
import { Search } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Input } from './input'

export function SearchInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <div className="relative min-w-0">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input {...props} type="search" className={cn('pl-9', className)} />
    </div>
  )
}
