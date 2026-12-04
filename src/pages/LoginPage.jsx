import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthBackground from '../components/AuthBackground'
import {
  AlertCircle,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Store,
} from 'lucide-react'

function getLandingPath(user, business, status) {
  if (status === 'active' || status === 'trial') {
    return business?.slug || user?.slug ? `/${business?.slug || user?.slug}` : '/admin'
  }

  return '/pendiente'
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login, user, business, accountStatus, initializing } = useAuth()
  const navigate = useNavigate()

  // Si ya tiene sesión activa, llevarlo a donde corresponde.
  useEffect(() => {
    if (initializing || !user) return
    navigate(getLandingPath(user, business, accountStatus), { replace: true })
  }, [initializing, user, business, accountStatus, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Por favor ingresa tu correo y contraseña.')
      return
    }

    setIsSubmitting(true)
    const result = await login(email, password)
    setIsSubmitting(false)

    if (!result.success) {
      setError(result.error || 'Credenciales incorrectas')
      return
    }

    navigate(getLandingPath(result.user, result.business, result.status))
  }

  return (
    <AuthBackground contentClassName="items-center justify-center p-5">
      <div className="bg-card/90 backdrop-blur-md rounded-3xl shadow-[0_20px_60px_rgba(45,32,19,0.28)] border border-white/60 p-8 sm:p-10 max-w-[420px] w-full text-center transition-all duration-300">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-light/40 to-primary/30 flex items-center justify-center mx-auto mb-4 shadow-sm border border-border-custom">
          <Store className="w-8 h-8 text-primary-dark" />
        </div>

        <h1 className="text-2xl font-bold text-text-dark mb-1">
          Iniciar Sesión
        </h1>
        <p className="text-xs sm:text-sm text-text-light mb-6">
          Gestiona el catálogo y los pedidos de tu negocio
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 py-2.5 px-3.5 rounded-xl text-xs mb-4 flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="flex flex-col gap-4 text-left" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-text-medium mb-1.5">
              Correo Electrónico
            </label>
            <div className="relative">
              <input
                type="email"
                required
                className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all duration-300 focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                placeholder="contacto@minegocio.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                autoFocus
              />
              <Mail className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-medium mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all duration-300 focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
              />
              <Lock className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl text-sm font-semibold cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            <span>{isSubmitting ? 'Ingresando...' : 'Ingresar al Panel'}</span>
          </button>
        </form>

        {/* Enlace para registrar un negocio */}
        <div className="mt-5 pt-4 border-t border-border-custom/80 text-xs text-text-medium">
          ¿Aún no tienes cuenta?{' '}
          <Link
            to="/register"
            className="font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Registra tu negocio</span>
          </Link>
        </div>
      </div>
    </AuthBackground>
  )
}
