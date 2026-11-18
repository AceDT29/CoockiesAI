import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, Store, LogIn, UserPlus, Settings, ShoppingBag } from 'lucide-react'

export default function Header() {
  const { currentUser, logout, getBusinessBySlug, demoBusiness } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Detectar si estamos en la vista de un negocio específico por la URL
  const pathParts = location.pathname.split('/').filter(Boolean)
  const currentSlug = pathParts[0]

  let activeBusiness = null
  if (currentSlug && !['login', 'register', 'admin', 'catalogo', 'feed', 'demo'].includes(currentSlug)) {
    activeBusiness = getBusinessBySlug(currentSlug)
  } else if (currentUser) {
    activeBusiness = currentUser
  } else if (['feed', 'demo', 'catalogo'].includes(currentSlug)) {
    activeBusiness = demoBusiness
  }

  const navbarGradient =
    activeBusiness?.theme?.navbar ||
    activeBusiness?.gradient ||
    'linear-gradient(135deg, #d4a373 0%, #b8885a 100%)'

  const homePath = currentUser?.slug ? `/${currentUser.slug}` : '/'
  const catalogPath = currentUser?.slug
    ? `/${currentUser.slug}/catalogo`
    : activeBusiness?.slug
    ? `/${activeBusiness.slug}/catalogo`
    : '/catalogo'

  return (
    <header
      className="px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between shadow-[0_2px_12px_rgba(0,0,0,0.15)] sticky top-0 z-50 transition-all duration-300"
      style={{ background: navbarGradient }}
    >
      {/* Logo */}
      <NavLink
        to={homePath}
        className="font-pacifico text-2xl sm:text-[26px] text-white drop-shadow-[2px_2px_4px_rgba(0,0,0,0.2)] flex items-center gap-1 shrink-0"
      >
        CookiesAI<span className="not-italic text-xl sm:text-2xl">🍪</span>
      </NavLink>

      {/* Navegación y Acciones de Sesión */}
      <div className="flex items-center gap-2 sm:gap-3">
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink
            to={homePath}
            className={({ isActive }) =>
              `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
              }`
            }
            end
          >
            🏠 {currentUser ? 'Mi Negocio' : 'Inicio'}
          </NavLink>

          <NavLink
            to={catalogPath}
            className={({ isActive }) =>
              `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
              }`
            }
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{currentUser ? 'Mi Catálogo' : 'Catálogo'}</span>
          </NavLink>

          {!currentUser && (
            <NavLink
              to="/feed"
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs'
                }`
              }
            >
              🏪 Feed Demo
            </NavLink>
          )}
        </nav>

        {/* Estado de la Sesión */}
        {currentUser ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Botón de acceso al panel Admin */}
            <NavLink
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-all backdrop-blur-xs"
              title={`Administrar ${currentUser.name}`}
            >
              {currentUser.photo ? (
                <img
                  src={currentUser.photo}
                  alt={currentUser.name}
                  className="w-5 h-5 rounded-full object-cover border border-white/50"
                />
              ) : (
                <Store className="w-4 h-4" />
              )}
              <span className="max-w-[110px] truncate hidden sm:inline">
                {currentUser.name}
              </span>
              <Settings className="w-3.5 h-3.5 opacity-80" />
            </NavLink>

            {/* Botón Cerrar Sesión */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium bg-red-500/80 hover:bg-red-600 text-white transition-all shadow-xs cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-300 ${
                  isActive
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
              <span>Registrar Negocio</span>
            </NavLink>
          </div>
        )}
      </div>
    </header>
  )
}
