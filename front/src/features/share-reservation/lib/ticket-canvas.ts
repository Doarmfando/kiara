// Primitivas de dibujo y medida compartidas por la composición del ticket.
export const TICKET_WIDTH = 540
export const TICKET_SCALE = 2
export const TICKET_EDGE = 20
export const TICKET_MARGIN = 52
export const TICKET_CONTENT = TICKET_WIDTH - 2 * TICKET_MARGIN
export const TICKET_FONT = '"Geist Variable", Arial, sans-serif'

export function ticketColor(role: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${role}`).trim()
}

export function font(ctx: CanvasRenderingContext2D, size: number, weight: number) {
  ctx.font = `${weight} ${size}px ${TICKET_FONT}`
}

export function fit(
  ctx: CanvasRenderingContext2D, value: string, width: number, size: number, min: number, weight: number,
) {
  font(ctx, size, weight)
  const measured = ctx.measureText(value).width
  return measured <= width ? size : Math.max(min, Math.floor(size * width / measured))
}

export function wrap(ctx: CanvasRenderingContext2D, value: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of value.split(/\s+/u)) {
    const joined = line ? `${line} ${word}` : word
    if (ctx.measureText(joined).width <= width) {
      line = joined
      continue
    }
    if (line) lines.push(line)
    line = ''
    if (ctx.measureText(word).width <= width) {
      line = word
      continue
    }
    for (const character of Array.from(word)) {
      if (line && ctx.measureText(line + character).width > width) {
        lines.push(line)
        line = ''
      }
      line += character
    }
  }
  if (line) lines.push(line)
  return lines
}

export function text(
  ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, weight: number, color: string,
  align: CanvasTextAlign = 'left',
) {
  font(ctx, size, weight)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = align
  ctx.fillStyle = color
  ctx.fillText(value, x, y + size * 0.91)
}

export function box(
  ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number, color: string,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fillStyle = color
  ctx.fill()
}

const iconPaths = {
  calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v6l4 2',
  check: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-4-10 3 3 5-6',
  dollar: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v12m2.5-9H11a1.5 1.5 0 1 0 0 3h2a1.5 1.5 0 1 1 0 3H9.5',
  ban: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM5 5l14 14',
}

export function icon(
  ctx: CanvasRenderingContext2D, name: keyof typeof iconPaths, x: number, y: number, size: number, color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D(iconPaths[name]))
  ctx.restore()
}


/** Dibuja las cifras con avance fijo y conserva el ancho natural de sus separadores. */
export function tabularText(
  ctx: CanvasRenderingContext2D, value: string, x: number, y: number, maxWidth: number,
  size: number, weight: number, color: string, align: 'left' | 'right' = 'left',
) {
  const digits = '0123456789'
  const glyphs = Array.from(value)
  const advances = () => {
    const digitWidth = Math.max(...Array.from(digits, (digit) => ctx.measureText(digit).width))
    return glyphs.map((glyph) => digits.includes(glyph) ? digitWidth : ctx.measureText(glyph).width)
  }
  const sum = (values: number[]) => values.reduce((total, width) => total + width, 0)
  font(ctx, size, weight)
  const usedSize = Math.floor(size * Math.min(1, maxWidth / sum(advances())))
  font(ctx, usedSize, weight)
  const widths = advances()
  let cursor = align === 'right' ? x - sum(widths) : x
  ctx.fillStyle = color
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'center'
  for (const [i, glyph] of glyphs.entries()) {
    const width = widths[i] ?? 0
    ctx.fillText(glyph, cursor + width / 2, y + usedSize * 0.91)
    cursor += width
  }
  return usedSize
}
