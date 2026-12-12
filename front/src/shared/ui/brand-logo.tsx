// Marca Bimbolera con el encuadre original, adaptada a cada superficie.
import { cn } from '@/shared/lib/utils'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn('relative inline-flex size-11 shrink-0 overflow-hidden rounded-lg bg-primary', className)}>
      <img src="/bimbolera.jpg" alt="" className="size-full scale-[1.48] object-cover" />
    </span>
  )
}
