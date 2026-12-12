// Gestiona el archivo y su URL hasta que cambia la selección o se cierra el diálogo.
import { useEffect, useState } from 'react'
import { generateTicketImage } from '../lib/generate-ticket-image'
import type { ReservationTicket } from './reservation-ticket'

type Result =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; file: File; url: string }

export function useTicketImage(ticket: ReservationTicket, attempt: number): Result {
  const [result, setResult] = useState<{
    ticket: ReservationTicket
    attempt: number
    image: Exclude<Result, { state: 'loading' }>
  }>()

  useEffect(() => {
    let current = true
    let url: string | undefined

    async function generate() {
      try {
        const file = await generateTicketImage(ticket)
        if (!current) return
        url = URL.createObjectURL(file)
        setResult({ ticket, attempt, image: { state: 'ready', file, url } })
      } catch {
        if (current) setResult({ ticket, attempt, image: { state: 'error' } })
      }
    }

    void generate()
    return () => {
      current = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [ticket, attempt])

  return result?.ticket === ticket && result.attempt === attempt ? result.image : { state: 'loading' }
}
