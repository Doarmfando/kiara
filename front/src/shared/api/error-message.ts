// Convierte cualquier error en un texto para el usuario, usando su `code` (datos.md).
import { t } from '@/shared/i18n'
import { ApiError } from './client'

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return t.errors[error.code] ?? t.defaultError
  }
  return t.defaultError
}
