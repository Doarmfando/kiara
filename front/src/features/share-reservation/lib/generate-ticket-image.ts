// Dibuja un PNG opaco, independiente del viewport y de la interfaz. Nunca incluye el pago.
import type { ReservationTicket } from '../model/reservation-ticket'
import { renderHeader, renderPerforation } from './ticket-artwork'
import {
  box, fit, font, icon, tabularText, text, ticketColor, wrap,
  TICKET_CONTENT, TICKET_EDGE, TICKET_FONT, TICKET_MARGIN, TICKET_SCALE, TICKET_WIDTH,
} from './ticket-canvas'

const x = TICKET_MARGIN
const right = TICKET_WIDTH - x

async function loadAssets(ticket: ReservationTicket) {
  const logo = new Image()
  logo.src = '/bimbolera.jpg'
  const sample = [ticket.title, ticket.name, ticket.date, ticket.duration, '0123456789 ÁÉÍÓÚ'].join(' ')
  await Promise.all([
    logo.decode(),
    ...[450, 550, 600, 700, 750].map((weight) => document.fonts.load(`${weight} 24px ${TICKET_FONT}`, sample)),
  ])
  return logo
}

function headerText(ctx: CanvasRenderingContext2D, ticket: ReservationTicket, y: number) {
  const titleSize = fit(ctx, ticket.title, TICKET_CONTENT, 41, 32, 750)
  font(ctx, titleSize, 750)
  const title = wrap(ctx, ticket.title, TICKET_CONTENT)
  const nameSize = fit(ctx, ticket.name, TICKET_CONTENT, 25, 20, 600)
  font(ctx, nameSize, 600)
  const name = wrap(ctx, ticket.name, TICKET_CONTENT)
  const titleStep = titleSize + 5
  const nameStep = nameSize + 5
  const nameTop = y + title.length * titleStep + 4
  return {
    bottom: nameTop + name.length * nameStep,
    paint() {
      const titleColor = ticketColor(ticket.variant === 'cancelled' ? 'pending-ink' : 'ticket-ink')
      title.forEach((line, i) => text(ctx, line, x, y + i * titleStep, titleSize, 750, titleColor))
      name.forEach((line, i) => text(ctx, line, x, nameTop + i * nameStep, nameSize, 600, ticketColor('ticket-muted')))
    },
  }
}

function schedule(ctx: CanvasRenderingContext2D, ticket: ReservationTicket, y: number, height: number) {
  const ink = ticketColor('ticket-ink')
  const cancelled = ticket.variant === 'cancelled'
  const accent = ticketColor(cancelled ? 'ticket-muted' : 'ticket-blue')
  const muted = ticketColor('ticket-muted')
  const gutter = x + 19
  const timeTop = y + 50

  box(ctx, x, y, TICKET_CONTENT, height, 13, ticketColor(cancelled ? 'ticket-cancelled' : 'ticket-soft'))
  icon(ctx, cancelled ? 'ban' : 'calendar', gutter, y + 18, 19, accent)
  const dateSize = fit(ctx, ticket.date, TICKET_CONTENT - 67, 19, 16, 600)
  text(ctx, ticket.date, gutter + 29, y + 15, dateSize, 600, ink)
  const timeSize = tabularText(ctx, ticket.time, gutter, timeTop, TICKET_CONTENT - 38, 64, 750, accent)
  const durationTop = timeTop + timeSize + 6
  icon(ctx, 'clock', gutter, durationTop + 2, 16, accent)
  text(ctx, ticket.duration, gutter + 25, durationTop, 17, 550, muted)
  if (ticket.endsNextDay) {
    text(ctx, ticket.endsNextDay, gutter + 25, durationTop + 23, 15, 550, muted)
  }
}

export async function generateTicketImage(ticket: ReservationTicket) {
  const logo = await loadAssets(ticket)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error()
  const top = 164
  const heading = headerText(ctx, ticket, top)
  const scheduleTop = heading.bottom + 18
  const scheduleHeight = 164 + (ticket.endsNextDay ? 23 : 0)
  const divider = scheduleTop + scheduleHeight + 20
  const height = Math.max(552, divider + 89)

  canvas.width = TICKET_WIDTH * TICKET_SCALE
  canvas.height = height * TICKET_SCALE
  ctx.scale(TICKET_SCALE, TICKET_SCALE)
  ctx.fillStyle = ticketColor('ticket-mat')
  ctx.fillRect(0, 0, TICKET_WIDTH, height)
  box(ctx, TICKET_EDGE, TICKET_EDGE, TICKET_WIDTH - 2 * TICKET_EDGE, height - 2 * TICKET_EDGE, 22, ticketColor('ticket-paper'))
  renderHeader(ctx, logo, 136)
  heading.paint()
  schedule(ctx, ticket, scheduleTop, scheduleHeight)
  renderPerforation(ctx, divider)

  const footerSize = fit(ctx, ticket.footer, TICKET_CONTENT - 36, 16, 13, 700)
  const footerTop = height - 62
  const footerColor = ticketColor(ticket.variant === 'cancelled' ? 'ticket-muted' : 'ticket-blue')
  ctx.strokeStyle = ticketColor('ticket-rule')
  ctx.beginPath()
  ctx.moveTo(x, footerTop + 10)
  ctx.lineTo(x + 16, footerTop + 10)
  ctx.moveTo(right - 16, footerTop + 10)
  ctx.lineTo(right, footerTop + 10)
  ctx.stroke()
  text(ctx, ticket.footer, TICKET_WIDTH / 2, footerTop, footerSize, 700, footerColor, 'center')

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((image) => image ? resolve(image) : reject(new Error()), 'image/png')
  })
  return new File([blob], ticket.filename, { type: 'image/png' })
}
