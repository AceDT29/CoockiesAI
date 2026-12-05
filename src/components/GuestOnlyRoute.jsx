import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getAuthLandingPath } from '../utils/authRedirect'

/**
 * Envuelve las vistas de autenticación (`/login`, `/register`).
 *
 * Si la app ya identificó al usuario (sesión restaurada o login reciente), lo
 * redirige a su negocio, al panel o a la vista de estado en lugar de mostrarle
 * un formulario que no necesita.
 */
export default function GuestOnlyRoute({ children }) {
  const { user, business, accountStatus, initializing } = useAuth()

  if (initializing) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    )
  }

  if (user) {
    return (
      <Navigate
        to={getAuthLandingPath(user, business, accountStatus)}
        replace
      />
    )
  }

  return children
}
