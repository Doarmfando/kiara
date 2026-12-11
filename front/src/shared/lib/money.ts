// Montos: llegan como cadena ("80.00"). Se calculan en centimos enteros (SPEC-08).

const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

/** "S/ 80.00" para mostrar. */
export function formatMoney(amount: string): string {
  return currency.format(Number(amount))
}

export const AMOUNT_PATTERN = /^\d{1,8}(\.\d{1,2})?$/

/** "40.5" -> 4050. Solo para cadenas que cumplen AMOUNT_PATTERN. */
export function toCents(amount: string): number {
  const [whole = '0', fraction = ''] = amount.trim().split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2))
}

/** 4050 -> "40.50". */
export function fromCents(cents: number): string {
  const value = Math.max(0, Math.round(cents))
  return `${Math.floor(value / 100)}.${String(value % 100).padStart(2, '0')}`
}

/** Monto sugerido por la tarifa: tarifa por hora x minutos / 60, en centimos (SPEC-08). */
export function suggestedPrice(hourlyRate: string, minutes: number): string {
  return fromCents((toCents(hourlyRate) * minutes) / 60)
}
