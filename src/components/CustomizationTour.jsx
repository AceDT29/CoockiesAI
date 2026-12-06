import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Layout,
  LayoutGrid,
  Palette,
  Save,
  Sliders,
  Type,
  X,
} from 'lucide-react'
import { DEFAULT_THEME } from '../constants/themeTemplates'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/**
 * Pasos del tutorial. Cada `target` debe existir como atributo
 * `data-tour="..."` en el personalizador o en la página que lo contiene.
 */
const TOUR_STEPS = [
  {
    id: 'studio',
    target: '[data-tour="studio"]',
    icon: Palette,
    title: 'Tu marca, a tu estilo',
    description:
      'Desde aquí puedes cambiar la personalidad visual de tu negocio sin saber de diseño. Te muestro dónde está cada cosa.',
  },
  {
    id: 'preview',
    target: '[data-tour="studio-preview"]',
    icon: Eye,
    title: 'Vista previa en vivo',
    description:
      'Cada cambio se refleja al instante: navbar, fondo, tarjetas y botones. Prueba sin miedo.',
  },
  {
    id: 'templates',
    target: '[data-tour="tab-templates"]',
    icon: Layout,
    title: '1. Layout y plantillas',
    description:
      'Elige un diseño base. “Classic Cocotero” es el look tropical de la casa; también hay opciones artesanales, oscuras y más.',
  },
  {
    id: 'colors',
    target: '[data-tour="tab-colors"]',
    icon: Sliders,
    title: '2. Colores y fondo',
    description:
      'Ajusta el degradado del fondo, el navbar, las tarjetas y el color de acento de tus botones.',
  },
  {
    id: 'hex-tip',
    target: '[data-tour="tab-colors"]',
    icon: Palette,
    title: 'Trae tus propios colores',
    description:
      'Consejo: si ves un color que te gusta en otra web, app o paleta, copia su código HEX (por ejemplo #D4A373) y pégalo en los campos de color. También puedes ajustarlo dígito a dígito para lograr el tono exacto de tu marca.',
    contexts: ['register'],
  },
  {
    id: 'fonts',
    target: '[data-tour="tab-fonts"]',
    icon: Type,
    title: '3. Tipografías',
    description:
      'Cambia la fuente de los títulos (H1) para que combine con tu marca. El texto de lectura se mantiene legible.',
  },
  {
    id: 'catalog',
    target: '[data-tour="tab-catalog"]',
    icon: LayoutGrid,
    title: '4. Catálogo y bordes',
    description:
      'Elige cómo se presentan tus productos (galería, lista o mosaico) y si prefieres esquinas totalmente rectas o redondeadas. Tus clientes también podrán cambiar la vista.',
  },
  {
    id: 'save',
    target: '[data-tour="save"]',
    icon: Save,
    title: 'Guarda y publica',
    description:
      'Cuando te guste el resultado, guarda los cambios. Puedes volver a abrir este tutorial con el botón “Tutorial”.',
  },
]

function CocoArrow({ direction }) {
  return (
    <div
      className="h-full w-full"
      style={{
        transform: `rotate(${direction === 'down' ? 180 : 0}deg)`,
        transformOrigin: 'center',
      }}
    >
      <svg
        width="58"
        height="58"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-full w-full drop-shadow-[0_4px_10px_rgba(45,32,19,0.35)]"
      >
        <defs>
          <linearGradient
            id="coco-tour-arrow-gradient"
            x1="10"
            y1="58"
            x2="54"
            y2="10"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#f9ba48" />
            <stop offset="0.55" stopColor="#ed6e4e" />
            <stop offset="1" stopColor="#d54039" />
          </linearGradient>
        </defs>
        <g className="coco-tour-arrow-bob">
          <path
            d="M32 58C24 48 40 40 32 24"
            stroke="url(#coco-tour-arrow-gradient)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="9 7"
            className="coco-tour-arrow-dash"
          />
          <path
            d="M23 31L32 19L41 31"
            stroke="url(#coco-tour-arrow-gradient)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  )
}

export default function CustomizationTour({ open, onClose, context = 'admin' }) {
  const [index, setIndex] = useState(0)
  const [layout, setLayout] = useState(null)
  const tooltipRef = useRef(null)
  const primaryBtnRef = useRef(null)

  const steps = useMemo(
    () =>
      TOUR_STEPS.filter(
        (step) => !step.contexts || step.contexts.includes(context)
      ).map((step) =>
        step.id === 'save' && context === 'register'
          ? {
              ...step,
              title: 'Completa tu registro',
              description:
                'Cuando termines de personalizar, completa el registro para crear tu página con este diseño.',
            }
          : step
      ),
    [context]
  )

  const activeStep = steps[Math.min(index, steps.length - 1)]
  const isLast = index >= steps.length - 1
  const StepIcon = activeStep.icon

  const measure = useCallback(() => {
    if (!open) return

    const target = document.querySelector(activeStep.target)
    if (!target) return

    const rect = target.getBoundingClientRect()
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const padding = 8

    const spotlight = {
      top: clamp(rect.top - padding, 4, viewportH - 8),
      left: clamp(rect.left - padding, 4, viewportW - 8),
      width: clamp(rect.width + padding * 2, 8, viewportW - 8),
      height: clamp(rect.height + padding * 2, 8, viewportH - 8),
    }

    const tipWidth = Math.min(360, viewportW - 32)
    const tipHeight = tooltipRef.current?.offsetHeight || 220
    const arrowSize = 58
    const gap = 12
    const spaceBelow = viewportH - rect.bottom
    const spaceAbove = rect.top
    const placeBelow =
      spaceBelow >= tipHeight + arrowSize + gap || spaceBelow >= spaceAbove

    let tipTop
    let arrowTop
    let direction

    if (placeBelow) {
      direction = 'up'
      arrowTop = rect.bottom + gap - 8
      tipTop = rect.bottom + gap + arrowSize
    } else {
      direction = 'down'
      arrowTop = rect.top - arrowSize - gap + 8
      tipTop = rect.top - tipHeight - gap - arrowSize
    }

    setLayout({
      spotlight,
      viewportW,
      viewportH,
      tipWidth,
      tipHeight,
      tipTop: clamp(tipTop, 12, viewportH - tipHeight - 12),
      tipLeft: clamp(
        rect.left + rect.width / 2 - tipWidth / 2,
        16,
        viewportW - tipWidth - 16
      ),
      arrowLeft: clamp(
        rect.left + rect.width / 2 - arrowSize / 2,
        8,
        viewportW - arrowSize - 8
      ),
      arrowTop: clamp(arrowTop, 8, viewportH - arrowSize - 8),
      direction,
    })
  }, [activeStep, open])

  // Bloquea el scroll de la página mientras el tutorial está abierto.
  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  // Centra el elemento resaltado y recalcula la posición del globo.
  useLayoutEffect(() => {
    if (!open) return undefined

    const target = document.querySelector(activeStep.target)
    if (!target) return undefined

    // Solo desplaza la página si el elemento no está cómodamente visible o si
    // el globo del tutorial no cabe ni arriba ni abajo del objetivo.
    const targetRect = target.getBoundingClientRect()
    const margin = 72
    const alreadyVisible =
      targetRect.top >= margin &&
      targetRect.bottom <= window.innerHeight - margin

    const tooltipHeight = tooltipRef.current?.offsetHeight || 240
    const arrowSize = 58
    const gap = 12
    const requiredSpace = tooltipHeight + arrowSize + gap
    const spaceBelow = window.innerHeight - targetRect.bottom
    const spaceAbove = targetRect.top
    const tooltipFits = spaceBelow >= requiredSpace || spaceAbove >= requiredSpace

    if (!alreadyVisible || !tooltipFits) {
      const preferBelow = spaceBelow >= spaceAbove
      const desiredTop = preferBelow
        ? Math.max(88, Math.min(window.innerHeight * 0.18, window.innerHeight - targetRect.height - 24))
        : Math.max(24, Math.min(window.innerHeight - targetRect.height - 88, window.innerHeight * 0.82))

      const bodyOverflow = document.body.style.overflow
      document.body.style.overflow = ''
      window.scrollBy({ top: targetRect.top - desiredTop, behavior: 'auto' })
      document.body.style.overflow = bodyOverflow
    }

    const frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [open, index, activeStep, measure])

  // Recalcula si cambia el tamaño de la ventana.
  useEffect(() => {
    if (!open) return undefined

    let frame = 0
    const reflow = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    window.addEventListener('resize', reflow)
    window.addEventListener('scroll', reflow, true)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', reflow)
      window.removeEventListener('scroll', reflow, true)
    }
  }, [open, measure])

  const goToPrevious = useCallback(() => {
    setLayout(null)
    setIndex((current) => Math.max(0, current - 1))
  }, [])

  const goToNext = useCallback(() => {
    if (isLast) {
      onClose()
      return
    }
    setLayout(null)
    setIndex((current) => Math.min(steps.length - 1, current + 1))
  }, [isLast, onClose, steps.length])

  // Accesibilidad: foco en la acción principal y atajos de teclado.
  useEffect(() => {
    if (!open) return undefined

    const focusTimer = window.setTimeout(() => {
      primaryBtnRef.current?.focus({ preventScroll: true })
    }, 80)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goToNext()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goToPrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, goToNext, goToPrevious, onClose])

  if (!open) return null

  const spotlight = layout?.spotlight

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[90]">
      {spotlight && (
        <>
          {/* Cuatro paneles oscuros alrededor del elemento resaltado. */}
          <div
            className="pointer-events-auto fixed left-0 right-0 top-0 bg-[#2d2013]/65 transition-all duration-200"
            style={{ height: Math.max(0, spotlight.top) }}
          />
          <div
            className="pointer-events-auto fixed bottom-0 left-0 right-0 bg-[#2d2013]/65 transition-all duration-200"
            style={{ top: spotlight.top + spotlight.height }}
          />
          <div
            className="pointer-events-auto fixed bg-[#2d2013]/65 transition-all duration-200"
            style={{
              top: spotlight.top,
              left: 0,
              width: Math.max(0, spotlight.left),
              height: spotlight.height,
            }}
          />
          <div
            className="pointer-events-auto fixed bg-[#2d2013]/65 transition-all duration-200"
            style={{
              top: spotlight.top,
              left: spotlight.left + spotlight.width,
              right: 0,
              height: spotlight.height,
            }}
          />

          {/* Evita clics accidentales dentro del hueco resaltado. */}
          <div
            className="pointer-events-auto fixed"
            style={{
              top: spotlight.top,
              left: spotlight.left,
              width: spotlight.width,
              height: spotlight.height,
            }}
            aria-hidden="true"
          />

          {/* Anillo pulsante estilo CocoteroAI. */}
          <div
            className="coco-tour-pulse pointer-events-none fixed rounded-2xl border-2 border-[#f9ba48]"
            style={{
              top: spotlight.top,
              left: spotlight.left,
              width: spotlight.width,
              height: spotlight.height,
            }}
          />
        </>
      )}

      {/* Flecha animada que apunta al elemento resaltado. */}
      {layout && (
        <div
          className="pointer-events-none fixed z-[93]"
          style={{
            top: layout.arrowTop,
            left: layout.arrowLeft,
            width: 58,
            height: 58,
          }}
        >
          <CocoArrow direction={layout.direction} />
        </div>
      )}

      {/* Tarjeta del tutorial. */}
      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="coco-tour-title"
        aria-describedby="coco-tour-desc"
        className="pointer-events-auto fixed z-[95]"
        style={{
          top: layout?.tipTop ?? 0,
          left: layout?.tipLeft ?? 16,
          width: layout?.tipWidth ?? Math.min(360, window.innerWidth - 32),
          opacity: layout ? 1 : 0,
          transition: 'opacity 160ms ease-out',
        }}
      >
        <div
          key={activeStep.id}
          className="coco-tour-pop overflow-hidden rounded-3xl border border-border-custom bg-card shadow-[0_24px_70px_rgba(45,32,19,0.35)]"
        >
          <div className="h-1.5 w-full" style={{ background: DEFAULT_THEME.navbar }} />

          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ background: DEFAULT_THEME.navbar }}
                >
                  <StepIcon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="font-pacifico text-[13px] leading-none text-primary-dark">
                    CocoteroAI
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-light">
                    Tutorial de personalización
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar tutorial"
                className="rounded-full p-1.5 text-text-light transition-colors hover:bg-cream hover:text-text-dark cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="coco-tour-title"
              className="mt-4 text-lg font-bold leading-tight text-text-dark"
            >
              {activeStep.title}
            </h3>
            <p
              id="coco-tour-desc"
              className="mt-1.5 text-[13px] leading-relaxed text-text-medium"
            >
              {activeStep.description}
            </p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {steps.map((step, stepIndex) => (
                  <span
                    key={step.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      stepIndex === index
                        ? 'w-5 bg-[#ed6e4e]'
                        : 'w-1.5 bg-border-custom'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-text-light">
                {index + 1} / {steps.length}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold text-text-light transition-colors hover:bg-cream hover:text-text-dark cursor-pointer"
              >
                Saltar
              </button>

              <div className="flex items-center gap-2">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={goToPrevious}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border-custom bg-cream px-3 py-2 text-xs font-semibold text-text-dark transition-all hover:bg-cream/70 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Anterior</span>
                  </button>
                )}

                <button
                  ref={primaryBtnRef}
                  type="button"
                  onClick={goToNext}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                  style={{ background: DEFAULT_THEME.navbar }}
                >
                  <span>{isLast ? 'Listo' : 'Siguiente'}</span>
                  {isLast ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
