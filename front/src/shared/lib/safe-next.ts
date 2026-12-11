// Valida el parametro ?next= para no redirigir fuera de la app (solo rutas internas).
export function safeNext(next: string | null, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback
  }
  return next
}
