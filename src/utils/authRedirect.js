/**
 * Ruta a la que debe ir un usuario ya identificado.
 *
 * Se usa tanto al terminar el login/registro como en las vistas de invitado
 * (`/login`, `/register`) para expulsar a quien ya tiene sesión.
 */
export function getAuthLandingPath(user, business, status) {
  const slug = business?.slug || user?.slug

  if (status === 'active' || status === 'trial') {
    return slug ? `/${slug}` : '/admin'
  }

  return '/pendiente'
}
