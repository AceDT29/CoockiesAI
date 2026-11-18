import { NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-gradient-to-br from-primary to-primary-dark px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between shadow-[0_2px_12px_rgba(180,150,100,0.2)] sticky top-0 z-50">
      <NavLink to="/" className="font-pacifico text-2xl sm:text-[28px] text-white drop-shadow-[2px_2px_4px_rgba(0,0,0,0.1)] flex items-center gap-1">
        CookiesAI<span className="not-italic text-xl sm:text-2xl">🍪</span>
      </NavLink>
      <nav className="flex items-center gap-1.5 sm:gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-[10px] text-xs sm:text-[13px] font-medium transition-all duration-300 ${
              isActive
                ? 'bg-white text-primary-dark border border-white'
                : 'text-white bg-white/15 border border-white/25 hover:bg-white/25'
            }`
          }
          end
        >
          🏠 Inicio
        </NavLink>
        <NavLink
          to="/feed"
          className={({ isActive }) =>
            `flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-[10px] text-xs sm:text-[13px] font-medium transition-all duration-300 ${
              isActive
                ? 'bg-white text-primary-dark border border-white'
                : 'text-white bg-white/15 border border-white/25 hover:bg-white/25'
            }`
          }
        >
          🏪 Feed Demo
        </NavLink>
        <NavLink
          to="/catalogo"
          className={({ isActive }) =>
            `flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-[10px] text-xs sm:text-[13px] font-medium transition-all duration-300 ${
              isActive
                ? 'bg-white text-primary-dark border border-white'
                : 'text-white bg-white/15 border border-white/25 hover:bg-white/25'
            }`
          }
        >
          📋 Catálogo
        </NavLink>
      </nav>
    </header>
  )
}
