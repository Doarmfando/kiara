// Acciones locales sobre el mismo archivo que muestra la vista previa.
const png = 'image/png'

export function canShareTicket(file: File) {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false
  try {
    return navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

export function canCopyTicket() {
  return window.isSecureContext
    && typeof navigator.clipboard?.write === 'function'
    && typeof ClipboardItem === 'function'
    && (typeof ClipboardItem.supports !== 'function' || ClipboardItem.supports(png))
}

export function shareTicket(file: File) {
  return navigator.share({ files: [file] })
}

export function copyTicket(file: File) {
  return navigator.clipboard.write([new ClipboardItem({ [png]: file })])
}

export function downloadTicket(file: File, url: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
}
