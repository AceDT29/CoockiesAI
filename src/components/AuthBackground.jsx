import desktopBackground from '../assets/palmtreeAI desktop.png'
import mobileBackground from '../assets/palmtreeAI mobile.png'

/**
 * Fondo principal de las vistas de bienvenida y autenticación.
 *
 * - En pantallas verticales (móvil/tablet retrato) usa la ilustración móvil.
 * - En pantallas horizontales (desktop/tablet apaisado) usa la de escritorio.
 * - La capa es fija para que el fondo no se desplace con formularios largos.
 * - Las veladuras mantienen el contraste de las tarjetas blancas y del header.
 */
export default function AuthBackground({ children, contentClassName = '' }) {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet={desktopBackground} />
          <img
            src={mobileBackground}
            alt=""
            draggable="false"
            fetchPriority="high"
            className="h-full w-full select-none object-cover object-bottom"
          />
        </picture>

        {/* Profundidad superior e inferior: integra el header y asienta la escena. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2d2013]/20 via-transparent to-[#2d2013]/35" />

        {/* Viñeta suave para que las tarjetas blancas resalten sin apagar el atardecer. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(45,32,19,0.22)_100%)]" />
      </div>

      <div
        className={`relative z-10 flex flex-1 flex-col ${contentClassName}`}
      >
        {children}
      </div>
    </div>
  )
}
