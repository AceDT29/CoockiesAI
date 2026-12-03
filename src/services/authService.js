import { http, refreshAccessToken } from './http'
import { tokenStore } from './tokenStore'
import { mapAuthResponseToSession, mapSessionUser } from './adapters'

function persistAuthResponse(payload) {
  const session = mapAuthResponseToSession(payload)
  tokenStore.setSession(session)
  return session
}

function cleanEmail(email) {
  return String(email || '').trim().toLowerCase()
}

/**
 * Autenticación, sesión y recuperación de contraseña.
 *
 * Las funciones de login/register ya guardan los tokens y el resumen del
 * usuario en tokenStore. Las páginas solo necesitan reaccionar al resultado.
 */
export const authService = {
  async login({ email, password, rememberMe = false, deviceInfo } = {}) {
    const payload = await http.post(
      '/api/auth/login',
      {
        email: cleanEmail(email),
        password,
        rememberMe: Boolean(rememberMe),
        deviceInfo,
      },
      { auth: false }
    )

    return {
      session: persistAuthResponse(payload),
      raw: payload,
    }
  },

  /**
   * Registra la cuenta y crea el tenant inicial (estado pending_approval).
   * El backend exige `displayName`; usamos el nombre del negocio si no llega.
   */
  async register(input = {}) {
    const businessName = String(input.businessName || input.name || '').trim()

    const payload = await http.post(
      '/api/auth/register',
      {
        email: cleanEmail(input.email),
        password: input.password,
        displayName: String(input.displayName || businessName).trim(),
        location: input.location || null,
        businessName,
        slug: input.slug || businessName,
        rememberMe: Boolean(input.rememberMe),
        deviceInfo: input.deviceInfo,
      },
      { auth: false }
    )

    return {
      session: persistAuthResponse(payload),
      raw: payload,
    }
  },

  /**
   * Valida el access token actual y refresca el resumen del usuario/negocio.
   * Si el token expiró, http reintenta automáticamente con el refresh token.
   */
  async me() {
    const payload = await http.get('/api/auth/return-user')
    const user = mapSessionUser(payload)

    return {
      user,
      business: payload.business || null,
    }
  },

  refresh: refreshAccessToken,

  /** Cierra solo este dispositivo. */
  async logout() {
    const refreshToken = tokenStore.getRefreshToken()

    try {
      if (refreshToken) {
        await http.post(
          '/api/auth/logout',
          { refreshToken },
          { auth: false, maxRetries: 0 }
        )
      }
    } finally {
      tokenStore.clear()
    }
  },

  /** Revoca todas las sesiones de la cuenta. */
  async logoutAll() {
    try {
      await http.post('/api/auth/logout-all')
    } finally {
      tokenStore.clear()
    }
  },

  forgotPassword(email) {
    return http.post(
      '/api/auth/forgot-password',
      { email: cleanEmail(email) },
      { auth: false, maxRetries: 0 }
    )
  },

  verifyResetCode(email, code) {
    return http.post(
      '/api/auth/verify-reset-code',
      { email: cleanEmail(email), code: String(code || '').trim() },
      { auth: false, maxRetries: 0 }
    )
  },

  verifyResetToken(token) {
    return http.get('/api/auth/verify-reset-token', {
      query: { token },
      auth: false,
      maxRetries: 0,
    })
  },

  resetPassword({ email, code, token, verificationToken, newPassword } = {}) {
    const body = { newPassword }

    if (email) body.email = cleanEmail(email)
    if (code) body.code = String(code).trim()
    if (token) body.token = token
    if (verificationToken) body.verificationToken = verificationToken

    return http.post('/api/auth/reset-password', body, {
      auth: false,
      maxRetries: 0,
    })
  },
}
