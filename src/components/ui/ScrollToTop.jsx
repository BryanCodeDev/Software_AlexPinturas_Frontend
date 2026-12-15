import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return undefined
    }
    // Enlaces tipo /contacto#faq: espera a que la sección exista y baja hasta ella
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }, 100)
    return () => clearTimeout(timer)
  }, [pathname, hash])

  return null
}