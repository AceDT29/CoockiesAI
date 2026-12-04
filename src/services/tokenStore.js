/**
 * Persistencia de la sesión del cliente.
 *
 * Solo guarda los tokens de sesión. No guarda correo, contraseña, negocios,
 * perfiles ni ningún dato del usuario: esos viven en memoria en AuthContext
 * y se reconstruyen desde el backend con authService.me().
 *
 * Nota de seguridad: localStorage es accesible desde JavaScript, por lo que
 * cualquier XSS podría leer los tokens. La alternativa robusta es migrar a
 * cookies httpOnly desde el backend; mientras tanto, este es el punto único
 * de lectura/escritura para poder cambiar la estrategia sin tocar las vistas.
 */
const ACCESS_TOKEN_KEY = 'cocoteroai.accessToken'
const REFRESH_TOKEN_KEY = 'cocoteroai.refreshToken'

export const SESSION_CHANGE_EVENT = 'cocoteroai:session-change'
export const SESSION_EXPIRED_EVENT = 'cocoteroai:session-expired'

// Claves de la marca anterior (CookiesAI). Se migran una sola vez para que
// el cambio de nombre no cierre la sesión de quien ya estaba dentro.
const LEGACY_ACCESS_TOKEN_KEY = 'cookiesai.accessToken'
const LEGACY_REFRESH_TOKEN_KEY = 'cookiesai.refreshToken'

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    // Navegadores con almacenamiento bloqueado (modo privado estricto, iframes)
    return null
  }
}

function migrateLegacySession() {
  const storage = getStorage()
  if (!storage) return
  try {
    if (!storage.getItem(ACCESS_TOKEN_KEY)) {
      const legacyAccess = storage.getItem(LEGACY_ACCESS_TOKEN_KEY)
      if (legacyAccess) storage.setItem(ACCESS_TOKEN_KEY, legacyAccess)
    }
    if (!storage.getItem(REFRESH_TOKEN_KEY)) {
      const legacyRefresh = storage.getItem(LEGACY_REFRESH_TOKEN_KEY)
      if (legacyRefresh) storage.setItem(REFRESH_TOKEN_KEY, legacyRefresh)
    }
    storage.removeItem(LEGACY_ACCESS_TOKEN_KEY)
    storage.removeItem(LEGACY_REFRESH_TOKEN_KEY)
  } catch {
    // Si el almacenamiento está bloqueado, la sesión seguirá solo en memoria.
  }
}

migrateLegacySession()

function readRaw(key) {
  const storage = getStorage()
  if (!storage) return null
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

function writeRaw(key, value) {
  const storage = getStorage()
  if (!storage) return
  try {
    if (value === null || value === undefined) storage.removeItem(key)
    else storage.setItem(key, value)
  } catch {
    // Cuota llena o almacenamiento bloqueado: la sesión seguirá en memoria
    // hasta la próxima recarga, pero no rompemos la aplicación.
  }
}

function removeRaw(key) {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(key)
  } catch {
    // Ignorar
  }
}

function emit(eventName, detail) {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') {
    return
  }
  try {
    window.dispatchEvent(new CustomEvent(eventName, { detail }))
  } catch {
    // CustomEvent no disponible en entornos muy antiguos
  }
}

export function getSession() {
  return {
    accessToken: readRaw(ACCESS_TOKEN_KEY),
    refreshToken: readRaw(REFRESH_TOKEN_KEY),
  }
}

export const tokenStore = {
  getAccessToken() {
    return readRaw(ACCESS_TOKEN_KEY)
  },

  getRefreshToken() {
    return readRaw(REFRESH_TOKEN_KEY)
  },

  getSession,

  hasSession() {
    return Boolean(readRaw(ACCESS_TOKEN_KEY) || readRaw(REFRESH_TOKEN_KEY))
  },

  /**
   * Guarda la sesión. Solo se persisten los tokens; cualquier otro campo
   * (por ejemplo `user`) se ignora a propósito.
   * @param {{ accessToken?: string|null, refreshToken?: string|null }} session
   */
  setSession({ accessToken, refreshToken } = {}) {
    if (accessToken !== undefined) writeRaw(ACCESS_TOKEN_KEY, accessToken)
    if (refreshToken !== undefined) writeRaw(REFRESH_TOKEN_KEY, refreshToken)
    emit(SESSION_CHANGE_EVENT, getSession())
  },

  clear() {
    removeRaw(ACCESS_TOKEN_KEY)
    removeRaw(REFRESH_TOKEN_KEY)
    emit(SESSION_CHANGE_EVENT, null)
  },
}

export function notifySessionExpired() {
  emit(SESSION_EXPIRED_EVENT, null)
}
