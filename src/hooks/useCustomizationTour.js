import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Clave de persistencia del tutorial de personalización.
 * Se guarda en localStorage para mostrarlo una sola vez por navegador.
 */
export const CUSTOMIZATION_TOUR_KEY = 'cocoteroai.tour.customization.v1'

export function hasSeenCustomizationTour() {
  try {
    return localStorage.getItem(CUSTOMIZATION_TOUR_KEY) === 'done'
  } catch {
    return false
  }
}

export function markCustomizationTourSeen() {
  try {
    localStorage.setItem(CUSTOMIZATION_TOUR_KEY, 'done')
  } catch {
    // Sin almacenamiento disponible: el tutorial simplemente se repetirá.
  }
}

/**
 * Controla la apertura del tutorial de personalización.
 *
 * - `autoStart`: lo abre automáticamente la primera vez.
 * - `autoStartSelector`: si se indica, espera a que ese elemento entre en
 *   pantalla (útil en el registro, donde el personalizador está más abajo).
 */
export function useCustomizationTour({
  autoStart = false,
  autoStartSelector = null,
  autoStartDelay = 650,
} = {}) {
  const [open, setOpen] = useState(false)
  const autoStartedRef = useRef(false)
  const delayRef = useRef(null)

  const start = useCallback(() => {
    autoStartedRef.current = true
    window.clearTimeout(delayRef.current)
    setOpen(true)
  }, [])

  const close = useCallback(() => {
    autoStartedRef.current = true
    window.clearTimeout(delayRef.current)
    setOpen(false)
    markCustomizationTourSeen()
  }, [])

  useEffect(() => {
    if (!autoStart || autoStartedRef.current || hasSeenCustomizationTour()) {
      return undefined
    }

    const scheduleOpen = () => {
      if (autoStartedRef.current || hasSeenCustomizationTour()) return
      autoStartedRef.current = true
      delayRef.current = window.setTimeout(() => setOpen(true), autoStartDelay)
    }

    if (!autoStartSelector) {
      scheduleOpen()
      return () => window.clearTimeout(delayRef.current)
    }

    const target = document.querySelector(autoStartSelector)
    if (!target) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        scheduleOpen()
      },
      { threshold: 0.6 }
    )

    observer.observe(target)

    return () => {
      observer.disconnect()
      window.clearTimeout(delayRef.current)
    }
  }, [autoStart, autoStartSelector, autoStartDelay])

  return { open, start, close }
}
