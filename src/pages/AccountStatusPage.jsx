import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_THEME, normalizeTheme } from '../constants/themeTemplates'
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Store,
} from 'lucide-react'

const STEPS = [
  {
    key: 'created',
    title: 'Cuenta creada',
    description: 'Tu correo y tu enlace ya están registrados.',
  },
  {
    key: 'review',
    title: 'En revisión',
    description: 'Un administrador está validando tu negocio.',
  },
  {
    key: 'active',
    title: 'Negocio activo',
    description: 'Tu perfil y catálogo se publicarán automáticamente.',
  },
]

function StatusShell({ theme, badge, icon, title, children }) {
  return (
    <div
      className="flex-1 w-full min-h-[calc(100vh-65px)] px-4 py-10 flex items-start justify-center transition-all duration-300"
      style={{ background: theme.background }}
    >
      <div
        className="w-full max-w-[560px] rounded-3xl border shadow-[0_12px_36px_rgba(0,0,0,0.10)] overflow-hidden"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.borderColor,
          color: theme.textColor,
        }}
      >
        <div
          className="relative px-6 pt-8 pb-10 text-center"
          style={{ background: theme.navbar }}
        >
          <div
            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center shadow-lg"
            style={{ backgroundColor: theme.cardBg, color: theme.accentDark }}
          >
            {icon}
          </div>
          <span
            className="inline-flex items-center gap-1.5 mt-4 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor: `${theme.cardBg}ee`,
              color: theme.accentDark,
            }}
          >
            {badge}
          </span>
        </div>

        <div className="-mt-5 px-6 sm:px-8 pb-8">
          <h1
            className="text-2xl sm:text-3xl font-bold leading-tight text-center"
            style={{ fontFamily: theme.fontHeading, color: theme.textColor }}
          >
            {title}
          </h1>
          {children}
        </div>
      </div>
    </div>
  )
}

export default function AccountStatusPage() {
  const navigate = useNavigate()
  const {
    user,
    business,
    accountStatus,
    initializing,
    refreshSession,
    logout,
  } = useAuth()

  const [refreshing, setRefreshing] = useState(false)
  const [message, setMessage] = useState('')

  const theme = normalizeTheme(business || { theme: DEFAULT_THEME })
  const displayName =
    business?.name || user?.displayName || user?.email || 'Tu negocio'
  const publicSlug = business?.slug || user?.slug || ''
  const isActive = accountStatus === 'active' || accountStatus === 'trial'

  if (initializing) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    setMessage('')

    try {
      const result = await refreshSession()
      const nextStatus = result?.user?.status || result?.business?.status

      if (nextStatus === 'active' || nextStatus === 'trial') {
        navigate(`/${result.business?.slug || result.user?.slug || ''}`)
        return
      }

      setMessage('Seguimos revisando tu cuenta. Vuelve a intentarlo en unos minutos.')
    } catch {
      setMessage('No pudimos actualizar el estado. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setRefreshing(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  if (isActive) {
    return (
      <StatusShell
        theme={theme}
        badge="Cuenta activa"
        icon={<CheckCircle2 className="w-8 h-8" />}
        title="Tu negocio ya está publicado"
      >
        <p
          className="text-sm text-center mt-3 leading-relaxed"
          style={{ color: theme.textLight }}
        >
          No necesitas esperar más. Tu perfil público y tu catálogo están
          disponibles para tus clientes.
        </p>

        <button
          type="button"
          onClick={() => navigate(`/${publicSlug}`)}
          className="w-full mt-6 py-3.5 px-5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
          style={{ backgroundColor: theme.accent }}
        >
          <Store className="w-4 h-4" />
          <span>Ver mi negocio</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="w-full mt-2.5 py-3 px-5 rounded-2xl text-sm font-semibold border transition-all cursor-pointer"
          style={{
            borderColor: theme.borderColor,
            color: theme.textColor,
            backgroundColor: `${theme.accent}0f`,
          }}
        >
          Ir al panel de administración
        </button>
      </StatusShell>
    )
  }

  if (accountStatus === 'suspended') {
    return (
      <StatusShell
        theme={theme}
        badge="Cuenta suspendida"
        icon={<AlertTriangle className="w-8 h-8" />}
        title="Tu cuenta está suspendida"
      >
        <p
          className="text-sm text-center mt-3 leading-relaxed"
          style={{ color: theme.textLight }}
        >
          El acceso público a <strong>{displayName}</strong> está pausado. Si
          crees que se trata de un error, contacta al equipo de CocoteroAI para
          revisar tu caso.
        </p>

        <div
          className="mt-5 p-4 rounded-2xl border text-xs leading-relaxed"
          style={{
            backgroundColor: `${theme.accent}0d`,
            borderColor: theme.borderColor,
            color: theme.textLight,
          }}
        >
          <p className="font-semibold" style={{ color: theme.textColor }}>
            ¿Qué puedes hacer?
          </p>
          <p className="mt-1">
            Escríbenos indicando el correo de tu cuenta y el nombre de tu
            negocio. Un administrador revisará la suspensión.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full mt-6 py-3 px-5 rounded-2xl text-sm font-semibold border flex items-center justify-center gap-2 transition-all cursor-pointer"
          style={{
            borderColor: theme.borderColor,
            color: theme.textColor,
          }}
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </StatusShell>
    )
  }

  if (accountStatus === 'expired') {
    return (
      <StatusShell
        theme={theme}
        badge="Período vencido"
        icon={<CalendarClock className="w-8 h-8" />}
        title="Tu período de prueba terminó"
      >
        <p
          className="text-sm text-center mt-3 leading-relaxed"
          style={{ color: theme.textLight }}
        >
          El perfil de <strong>{displayName}</strong> ya no está visible al
          público. Tus datos y tu catálogo siguen guardados: al reactivar la
          cuenta volverán a publicarse.
        </p>

        <div
          className="mt-5 p-4 rounded-2xl border text-xs leading-relaxed"
          style={{
            backgroundColor: `${theme.accent}0d`,
            borderColor: theme.borderColor,
            color: theme.textLight,
          }}
        >
          <p className="font-semibold" style={{ color: theme.textColor }}>
            Para reactivar tu cuenta
          </p>
          <p className="mt-1">
            Contacta al administrador de CocoteroAI y solicita la renovación o
            extensión de tu período.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full mt-6 py-3 px-5 rounded-2xl text-sm font-semibold border flex items-center justify-center gap-2 transition-all cursor-pointer"
          style={{
            borderColor: theme.borderColor,
            color: theme.textColor,
          }}
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </StatusShell>
    )
  }

  // pending_approval (y cualquier estado desconocido) → vista de espera
  return (
    <StatusShell
      theme={theme}
      badge="En revisión"
      icon={<Clock3 className="w-8 h-8" />}
      title="Tu negocio está en lista de espera"
    >
      <p
        className="text-sm text-center mt-3 leading-relaxed"
        style={{ color: theme.textLight }}
      >
        Recibimos el registro de <strong>{displayName}</strong>. Un
        administrador revisará tu cuenta y, cuando la apruebe, tu perfil y tu
        catálogo se publicarán automáticamente.
      </p>

      <div className="mt-6 space-y-1">
        {STEPS.map((step, index) => {
          const done = step.key === 'created'
          const active = step.key === 'review'
          const stateColor = done || active ? theme.accent : theme.textLight

          return (
            <div key={step.key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0"
                  style={{
                    borderColor: stateColor,
                    backgroundColor:
                      done || active ? `${theme.accent}18` : 'transparent',
                    color: stateColor,
                  }}
                >
                  {done ? (
                    <Check className="w-4 h-4" />
                  ) : active ? (
                    <Clock3 className="w-4 h-4" />
                  ) : (
                    <span className="text-xs font-bold">{index + 1}</span>
                  )}
                </span>
                {index < STEPS.length - 1 && (
                  <span
                    className="w-0.5 flex-1 min-h-5 my-1"
                    style={{ backgroundColor: `${theme.borderColor}` }}
                  />
                )}
              </div>

              <div className="pb-4">
                <p
                  className="text-sm font-bold"
                  style={{
                    color:
                      done || active ? theme.textColor : theme.textLight,
                  }}
                >
                  {step.title}
                </p>
                <p className="text-xs mt-0.5" style={{ color: theme.textLight }}>
                  {step.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2"
        style={{ color: theme.textLight }}
      >
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs min-w-0"
          style={{ borderColor: theme.borderColor }}
        >
          <Mail className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
          <span className="truncate">{user.email}</span>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs min-w-0"
          style={{ borderColor: theme.borderColor }}
        >
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: theme.accent }}
          />
          <span className="truncate font-mono">
            {publicSlug ? `/${publicSlug}` : 'Enlace pendiente'}
          </span>
        </div>
      </div>

      {message && (
        <p
          className="mt-4 text-xs text-center rounded-xl px-3 py-2.5 border"
          style={{
            borderColor: theme.borderColor,
            backgroundColor: `${theme.accent}0d`,
            color: theme.textLight,
          }}
        >
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={handleRefresh}
        disabled={refreshing}
        className="w-full mt-5 py-3.5 px-5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        style={{ backgroundColor: theme.accent }}
      >
        {refreshing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <RefreshCw className="w-4 h-4" />
        )}
        <span>{refreshing ? 'Consultando estado...' : 'Revisar estado'}</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('/admin')}
        className="w-full mt-2.5 py-3 px-5 rounded-2xl text-sm font-semibold border transition-all cursor-pointer"
        style={{
          borderColor: theme.borderColor,
          color: theme.textColor,
          backgroundColor: `${theme.accent}0f`,
        }}
      >
        Completar o editar mi negocio
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className="w-full mt-2.5 py-2.5 px-5 rounded-2xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all hover:opacity-80 cursor-pointer"
        style={{ color: theme.textLight }}
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Cerrar sesión</span>
      </button>
    </StatusShell>
  )
}
