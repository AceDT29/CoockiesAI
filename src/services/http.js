import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './config'
import { ApiError, extractErrorMessage, normalizeApiError } from './errors'
import { notifySessionExpired, tokenStore } from './tokenStore'
import { mapAuthResponseToSession } from './adapters'

const REFRESH_PATH = '/api/auth/refresh'

// Una sola renovación en vuelo: si varias peticiones reciben 401 al mismo
// tiempo, todas esperan el mismo refresh en lugar de rotar el token en paralelo.
let refreshPromise = null

function buildQuery(query) {
  if (!query || typeof query !== 'object') return ''

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null && item !== '') {
          params.append(key, String(item))
        }
      }
      continue
    }

    params.append(key, typeof value === 'boolean' ? String(value) : String(value))
  }

  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}${buildQuery(query)}`
}

function isFormData(body) {
  return typeof FormData !== 'undefined' && body instanceof FormData
}

function isBinaryBody(body) {
  if (!body) return false
  if (typeof Blob !== 'undefined' && body instanceof Blob) return true
  if (typeof ArrayBuffer !== 'undefined') {
    if (body instanceof ArrayBuffer) return true
    if (ArrayBuffer.isView(body)) return true
  }
  return false
}

function shouldSerializeAsJson(body) {
  return body !== undefined && body !== null && !isBinaryBody(body) && !isFormData(body)
}

function buildHeaders({ auth = true, body, contentType, headers } = {}) {
  const finalHeaders = { Accept: 'application/json', ...headers }

  if (contentType) {
    finalHeaders['Content-Type'] = contentType
  } else if (shouldSerializeAsJson(body)) {
    finalHeaders['Content-Type'] = 'application/json'
  }

  if (auth !== false) {
    const token = tokenStore.getAccessToken()
    if (token) finalHeaders.Authorization = `Bearer ${token}`
  }

  return finalHeaders
}

async function parseBody(response) {
  if (response.status === 204 || response.status === 205) return null

  const text = await response.text()
  if (!text) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  // Algunos errores del backend llegan como texto plano (por ejemplo los
  // límites de express-rate-limit); intentamos JSON por si acaso.
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function toApiError(response, payload) {
  const fallback = response.statusText || 'API_ERROR'
  const code =
    payload && typeof payload === 'object'
      ? payload.code || payload.message || null
      : null

  const error = new ApiError(extractErrorMessage(payload, fallback), {
    status: response.status,
    code,
    details: payload,
    payload,
  })

  if (payload && typeof payload === 'object' && payload.retryAfter !== undefined) {
    error.retryAfter = payload.retryAfter
  }

  return error
}

async function performFetch(
  path,
  {
    method = 'GET',
    body,
    query,
    headers,
    auth = true,
    contentType,
    timeoutMs = REQUEST_TIMEOUT_MS,
  } = {}
) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers: buildHeaders({ auth, body, contentType, headers }),
      body: shouldSerializeAsJson(body) ? JSON.stringify(body) : body,
      signal: controller.signal,
    })

    const payload = await parseBody(response)
    return { response, payload }
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError(
        `La solicitud tardó más de ${Math.round(timeoutMs / 1000)}s. Revisa tu conexión e inténtalo de nuevo.`,
        { status: 0, code: 'REQUEST_TIMEOUT', cause: error }
      )
    }

    throw normalizeApiError(
      error,
      'No se pudo conectar con el servidor. Verifica que el backend esté en línea.'
    )
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Renueva el access token usando el refresh token guardado.
 * Cualquier fallo limpia la sesión y emite SESSION_EXPIRED_EVENT.
 *
 * @returns {Promise<{accessToken: string, refreshToken: string, user: Object}>}
 */
export function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const refreshToken = tokenStore.getRefreshToken()
    if (!refreshToken) {
      throw new ApiError('No hay una sesión activa para renovar.', {
        status: 401,
        code: 'MISSING_REFRESH_TOKEN',
      })
    }

    const { response, payload } = await performFetch(REFRESH_PATH, {
      method: 'POST',
      body: { refreshToken },
      auth: false,
      timeoutMs: Math.min(REQUEST_TIMEOUT_MS, 15000),
    })

    if (!response.ok || !payload || payload.ok === false) {
      throw toApiError(response, payload)
    }

    const session = mapAuthResponseToSession(payload)
    tokenStore.setSession(session)
    return session
  })()
    .catch((error) => {
      const normalized = normalizeApiError(error, 'SESSION_EXPIRED')

      // Solo cerramos la sesión si el servidor rechazó el refresh (400/401/403).
      // Un fallo de red o un 5xx no debe expulsar al usuario: se puede reintentar.
      if ([400, 401, 403].includes(normalized.status)) {
        tokenStore.clear()
        notifySessionExpired()
      }

      throw normalized
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

/**
 * Petición autenticada con reintento único tras renovar el token.
 *
 * @param {string} path Ruta absoluta dentro del backend, por ejemplo '/api/business/me'.
 * @param {Object} [options]
 * @param {string} [options.method]
 * @param {*} [options.body] Objeto JSON, Blob/File, ArrayBuffer o FormData.
 * @param {Object} [options.query]
 * @param {boolean} [options.auth=true] Si es false no envía Authorization.
 * @param {number} [options.maxRetries=1] Reintentos tras un 401.
 * @returns {Promise<any>} Payload JSON (o texto) de la respuesta.
 */
export async function request(path, options = {}) {
  const { maxRetries = 1, ...fetchOptions } = options
  const isRefreshCall = path === REFRESH_PATH

  try {
    const { response, payload } = await performFetch(path, fetchOptions)

    const canRefresh =
      response.status === 401 &&
      maxRetries > 0 &&
      fetchOptions.auth !== false &&
      !isRefreshCall &&
      Boolean(tokenStore.getRefreshToken())

    if (canRefresh) {
      await refreshAccessToken()
      return await request(path, { ...fetchOptions, maxRetries: maxRetries - 1 })
    }

    if (!response.ok) throw toApiError(response, payload)
    return payload
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export const http = {
  request,

  get(path, options = {}) {
    return request(path, { ...options, method: 'GET' })
  },

  post(path, body, options = {}) {
    return request(path, { ...options, method: 'POST', body })
  },

  put(path, body, options = {}) {
    return request(path, { ...options, method: 'PUT', body })
  },

  patch(path, body, options = {}) {
    return request(path, { ...options, method: 'PATCH', body })
  },

  delete(path, options = {}) {
    return request(path, { ...options, method: 'DELETE' })
  },

  /**
   * Sube un archivo binario (File/Blob/ArrayBuffer) sin multipart.
   * El backend valida tipo real por magic bytes y tamaño máximo.
   */
  upload(path, body, { query, contentType, timeoutMs = 60000, ...options } = {}) {
    return request(path, {
      ...options,
      method: options.method || 'POST',
      body,
      query,
      contentType: contentType || (typeof File !== 'undefined' && body instanceof File ? body.type : undefined),
      timeoutMs,
    })
  },
}
