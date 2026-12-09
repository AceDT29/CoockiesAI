import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getFriendlyErrorMessage } from '../utils/authErrors'
import { qrService } from '../services/qrService'
import { AlertTriangle, ArrowLeft, Loader2, QrCode } from 'lucide-react'

/**
 * Resuelve un enlace corto de QR (`/q/:code`) y redirige al catálogo real.
 *
 * El backend devuelve la ruta interna y registra el escaneo de forma anónima
 * y agregada. Si el negocio no es público, el código no existe o el backend
 * no está disponible, se muestra un estado de error sin exponer detalles.
 */
export default function QrRedirectPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    qrService
      .resolve(code)
      .then((path) => {
        if (!active) return

        if (!path) {
          setError('Este código QR no está disponible.')
          return
        }

        navigate(path, { replace: true })
      })
      .catch((requestError) => {
        if (!active) return

        setError(
          requestError?.status === 404
            ? 'Este enlace QR no existe o el catálogo ya no está público.'
            : getFriendlyErrorMessage(requestError)
        )
      })

    return () => {
      active = false
    }
  }, [code, navigate])

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-65px)] px-4 py-10 flex items-start justify-center">
      <div className="w-full max-w-md rounded-3xl border border-border-custom bg-card p-6 sm:p-8 text-center shadow-[0_12px_36px_rgba(45,32,19,0.12)]">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
            error
              ? 'border-amber-200 bg-amber-50 text-amber-700'
              : 'border-primary/20 bg-primary/10 text-primary-dark'
          }`}
        >
          {error ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <QrCode className="h-7 w-7" />
          )}
        </div>

        {error ? (
          <>
            <h1 className="mt-4 text-xl font-bold text-text-dark">
              No pudimos abrir el catálogo
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-text-medium">
              {error}
            </p>
            <p className="mt-1 text-xs text-text-light">
              Pide al negocio un enlace actualizado o escanea el QR de nuevo.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-xl font-bold text-text-dark">
              Abriendo el catálogo
            </h1>
            <p className="mt-2 text-sm text-text-medium">
              Te estamos llevando al catálogo del negocio.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-primary-dark">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Un momento...</span>
            </div>
          </>
        )}

        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-border-custom bg-cream px-4 py-2.5 text-xs font-semibold text-text-dark transition-all hover:bg-cream/70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ir al inicio</span>
        </Link>
      </div>
    </div>
  )
}
