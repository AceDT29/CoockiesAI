import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBusinessView } from '../hooks/useBusinessView'
import { BUSINESS_STATUS_LABELS } from '../constants/authStatus'
import { normalizeTheme } from '../constants/themeTemplates'
import {
  Clock3,
  LogIn,
  LogOut,
  Settings,
  ShieldAlert,
  ShoppingBag,
  UserPlus,
} from 'lucide-react'

const RESERVED_PATHS = ['login', 'register', 'admin', 'catalogo', 'feed', 'demo', 'pendiente']

export default function Header() {
  const {
    user,
    business,
    logout,
    isPendingApproval,
    isBlocked,
    accountStatus,
  } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const pathParts = location.pathname.split('/').filter(Boolean)
  const currentSlug = pathParts[0]
  const isSpecialPath = !currentSlug || RESERVED_PATHS.includes(currentSlug)

  // En una ruta de negocio, resuelve el tema del negocio visitado (propio,
  // demo o público). En rutas especiales usa el negocio propio o la demo.
  const { targetBusiness: activeBusiness } = useBusinessView(
    isSpecialPath ? null : currentSlug
  )

  const activeTheme = normalizeTheme(activeBusiness)
  const navbarGradient = activeTheme.navbar
  // El título muestra el negocio del usuario, así que su fuente debe salir de
  // ese negocio (o del visitado/demo cuando aún no hay sesión).
  const titleFont = normalizeTheme(business || activeBusiness).fontHeading

  const homePath = business?.slug
    ? isPendingApproval
      ? '/pendiente'
      : `/${business.slug}`
    : user
      ? '/pendiente'
      : '/'

  const catalogPath = business?.slug
    ? `/${business.slug}/catalogo`
    : '/catalogo'

  const statusLabel = accountStatus ? BUSINESS_STATUS_LABELS[accountStatus] : null

  return (
    <header
      className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.15)] sticky top-0 z-50 transition-all duration-300"
      style={{ background: navbarGradient }}
    >
      {/* Logo */}
      <div className="min-w-0 px-1 md:px-2">
        <div
          className="truncate text-base min-[360px]:text-lg sm:text-[26px] text-white drop-shadow-[2px_2px_4px_rgba(0,0,0,0.2)] flex items-center gap-1"
          style={{ fontFamily: titleFont }}
        >
          <NavLink to={homePath} className="min-w-0 truncate">
            {business?.name || user?.displayName || 'CocoteroAI'}
            <span className="not-italic text-xl sm:text-2xl"></span>
          </NavLink>
        </div>
      </div>

      {/* Navegación y Acciones de Sesión */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink
            to={homePath}
            className={({ isActive }) =>
              `flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${isActive
                ? 'bg-white text-gray-900 shadow-md'
                : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
              }`
            }
            end
          >
            {user ? 'Mi Negocio' : 'Inicio'}
          </NavLink>

          {user && business && (
            <NavLink
              to={catalogPath}
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${isActive
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
                }`
              }
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Mi Catálogo</span>
            </NavLink>
          )}

          {!user && (
            <NavLink
              to="/feed"
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${isActive
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
                }`
              }
            >
              Feed Demo
            </NavLink>
          )}
        </nav>

        {/* Estado de la Sesión */}
        {user ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isPendingApproval && (
              <NavLink
                to="/pendiente"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-amber-400/90 hover:bg-amber-300 text-amber-950 border border-amber-200/60 transition-all"
                title={statusLabel}
              >
                <Clock3 className="w-3.5 h-3.5" />
                <span>En revisión</span>
              </NavLink>
            )}

            {isBlocked && (
              <NavLink
                to="/pendiente"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-red-500/90 hover:bg-red-500 text-white border border-red-300/40 transition-all"
                title={statusLabel}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Cuenta bloqueada</span>
              </NavLink>
            )}

            {!isPendingApproval && !isBlocked && (
              <NavLink
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-all backdrop-blur-xs"
                title={`Administrar ${business?.name || user.displayName || 'mi negocio'}`}
              >
                <Settings className="w-3.5 h-3.5 opacity-80" />
                <span className="max-w-27.5 truncate hidden sm:inline">
                  {business?.name || user.displayName || 'Panel'}
                </span>
              </NavLink>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium bg-red-500/80 hover:bg-red-600 text-white transition-all shadow-xs cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-300 ${isActive
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-white bg-white/15 hover:bg-white/25 border border-white/20'
                }`
              }
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Entrar</span>
            </NavLink>
            <NavLink
              to="/register"
              className="flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-gray-900 hover:bg-cream shadow-sm transition-all duration-300"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="sm:hidden">Registrar</span>
              <span className="hidden sm:inline">Registrar Negocio</span>
            </NavLink>
          </div>
        )}
      </div>
    </header>
  )
}
