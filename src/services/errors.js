/**
 * Error normalizado para todas las llamadas al backend.
 *
 * El servidor responde con formas ligeramente distintas:
 *   { ok: false, message: '...' }
 *   { ok: false, error: '...' }
 *   { ok: false, message: '...', error: '...' }
 *
 * ApiError unifica todo para que las páginas solo tengan que leer
 * `error.message`, `error.status` y `error.code`.
 */
export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = null, details = null, payload = null, cause = null } = {}
  ) {
    super(message || 'Error inesperado de la API');
    this.name = 'ApiError';
    this.status = status;
    this.code = code || message || 'UNKNOWN_ERROR';
    this.details = details;
    this.payload = payload;
    if (cause) this.cause = cause;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get isValidationError() {
    return [400, 409, 422].includes(this.status);
  }

  get isRateLimited() {
    return this.status === 429;
  }
}

/**
 * Extrae el mensaje legible de cualquier respuesta de error del backend.
 * @param {unknown} payload
 * @param {string} fallback
 * @returns {string}
 */
export function extractErrorMessage(payload, fallback = 'Error inesperado de la API') {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload.trim() || fallback;

  const candidate =
    payload.message ||
    payload.error ||
    payload.detail ||
    payload.error_description;

  return typeof candidate === 'string' && candidate.trim()
    ? candidate
    : fallback;
}

/**
 * Convierte cualquier excepción en un ApiError.
 * @param {unknown} error
 * @param {string} [fallback]
 * @returns {ApiError}
 */
export function normalizeApiError(error, fallback = 'Error inesperado de la API') {
  if (error instanceof ApiError) return error;

  if (error instanceof Error) {
    return new ApiError(error.message || fallback, {
      status: 0,
      code: error.name || 'NETWORK_ERROR',
      cause: error,
    });
  }

  return new ApiError(fallback, {
    status: 0,
    code: 'UNKNOWN_ERROR',
    payload: error,
  });
}
