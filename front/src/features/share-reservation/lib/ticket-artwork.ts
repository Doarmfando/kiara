// Identidad deportiva y perforación impresas en el ticket.
import { t } from '@/shared/i18n'
import { box, text, ticketColor, TICKET_CONTENT, TICKET_EDGE, TICKET_MARGIN, TICKET_WIDTH } from './ticket-canvas'

export function renderHeader(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, bottom: number) {
  const edge = TICKET_EDGE
  const width = TICKET_WIDTH - 2 * edge
  const white = ticketColor('ticket-paper')

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(edge, edge, width, bottom - edge, [22, 22, 0, 0])
  ctx.clip()
  box(ctx, edge, edge, width, bottom - edge, 0, ticketColor('ticket-blue'))

  ctx.fillStyle = ticketColor('ticket-deep')
  ctx.beginPath()
  ctx.moveTo(340, edge)
  ctx.lineTo(520, edge)
  ctx.lineTo(520, bottom)
  ctx.lineTo(280, bottom)
  ctx.closePath()
  ctx.fill()

  // Plano simplificado de la cancha, separado del nombre y del símbolo.
  ctx.save()
  ctx.translate(416, 83)
  ctx.rotate(-0.22)
  ctx.globalAlpha = 0.28
  ctx.strokeStyle = white
  ctx.lineWidth = 1.3
  ctx.strokeRect(-86, -46, 172, 92)
  ctx.strokeRect(-86, -26, 30, 52)
  ctx.strokeRect(56, -26, 30, 52)
  ctx.strokeRect(-86, -13, 11, 26)
  ctx.strokeRect(75, -13, 11, 26)
  ctx.beginPath()
  ctx.moveTo(0, -46)
  ctx.lineTo(0, 46)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 17, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = white
  ctx.beginPath()
  ctx.arc(0, 0, 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const logoSize = 67
  const logoTop = 46
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(TICKET_MARGIN, logoTop, logoSize, logoSize, 13)
  ctx.clip()
  // Se recorta el margen del original de forma proporcional.
  const crop = Math.min(logo.naturalWidth, logo.naturalHeight) / 1.42
  ctx.drawImage(
    logo, (logo.naturalWidth - crop) / 2, (logo.naturalHeight - crop) / 2,
    crop, crop, TICKET_MARGIN, logoTop, logoSize, logoSize,
  )
  ctx.restore()
  ctx.strokeStyle = ticketColor('ticket-ice')
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(TICKET_MARGIN + 0.5, logoTop + 0.5, logoSize - 1, logoSize - 1, 13)
  ctx.stroke()

  text(ctx, t.nav.appName, 133, 47, 29, 750, white)
  text(ctx, t.shareReservation.brandCaption, 134, 85, 13, 550, ticketColor('ticket-ice'))
  ctx.restore()
}

export function renderPerforation(ctx: CanvasRenderingContext2D, y: number) {
  ctx.save()
  ctx.strokeStyle = ticketColor('ticket-rule')
  ctx.setLineDash([4, 5])
  ctx.beginPath()
  ctx.moveTo(TICKET_MARGIN, y)
  ctx.lineTo(TICKET_MARGIN + TICKET_CONTENT, y)
  ctx.stroke()
  ctx.restore()
  for (const x of [TICKET_EDGE, TICKET_WIDTH - TICKET_EDGE]) {
    ctx.beginPath()
    ctx.arc(x, y, 9, 0, Math.PI * 2)
    ctx.fillStyle = ticketColor('ticket-mat')
    ctx.fill()
  }
}
