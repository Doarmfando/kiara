// El menú se superpone cuando el espacio no permite mantener la barra fija.
import { useEffect, useState } from 'react'

const sidebarMedia = '(width < 1024px)'

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(sidebarMedia).matches)

  useEffect(() => {
    const query = window.matchMedia(sidebarMedia)
    const update = () => setIsMobile(query.matches)
    query.addEventListener('change', update)
    update()
    return () => query.removeEventListener('change', update)
  }, [])

  return isMobile
}
