/**
 * Traducción centralizada de errores de autenticación.
 *
 * El backend responde con códigos (`INVALID_CREDENTIALS`, `USER_ALREADY_EXISTS`,
 * `TOKEN_EXPIRED`, etc.), mensajes ya redactados en español o errores de red.
 * Este módulo convierte todos esos casos en un mensaje claro para el usuario,
 * sin exponer códigos técnicos ni detalles internos del servidor.
 */

const AUTH_ERROR_MESSAGES = {
  // Credenciales y sesión
  INVALID_CREDENTIALS: 'El correo o la contraseña no son correctos.',
  MISSING_EMAIL_OR_PASSWORD: 'Ingresa tu correo y tu contraseña.',
  MISSING_EMAIL: 'Ingresa tu correo electrónico.',
  MISSING_REFRESH_TOKEN: 'Tu sesión expiró. Inicia sesión de nuevo.',
  MISSING_TOKEN_IN_HEADERS: 'Tu sesión no está activa. Inicia sesión de nuevo.',
  UNAUTHORIZED: 'Tu sesión expiró. Inicia sesión de nuevo.',
  TOKEN_EXPIRED: 'Tu sesión expiró. Inicia sesión de nuevo.',
  INVALID_TOKEN: 'El enlace no es válido o ya expiró. Solicita uno nuevo.',
  INVALID_TOKEN_PURPOSE: 'Este enlace no es válido para restablecer la contraseña.',
  MISSING_TOKEN: 'El enlace no es válido. Solicita uno nuevo.',
  MISSING_TOKEN_OR_PASSWORD: 'El enlace no es válido o falta la nueva contraseña.',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 6 caracteres.',
  MISSING_EMAIL_OR_CODE: 'Ingresa tu correo y el código de verificación.',
  SESSION_EXPIRED: 'Tu sesión expiró. Inicia sesión de nuevo.',

  // Registro y cuenta
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo.',
  USER_NOT_FOUND: 'No encontramos una cuenta con este correo.',
  USER_ALREADY_HAS_BUSINESS: 'Esta cuenta ya tiene un negocio registrado.',
  BUSINESS_NOT_FOUND: 'No encontramos el negocio asociado a tu cuenta.',
  BUSINESS_SUSPENDED: 'Tu negocio está suspendido. Contacta al administrador para reactivarlo.',
  BUSINESS_SUSPENDED_OR_EXPIRED: 'Tu negocio está suspendido o su período venció. Contacta al administrador.',
  ADMIN_ACCOUNT_SUSPENDED: 'Tu cuenta administrativa está suspendida.',
  CANNOT_SUSPEND_SUPERADMIN: 'El Super Administrador principal no puede ser suspendido.',
  FORBIDDEN_ADMIN_ACCESS_REQUIRED: 'No tienes permisos de administrador para esta acción.',

  // Planes y límites
  CATALOG_ITEM_LIMIT_REACHED: 'Alcanzaste el límite de productos de tu plan. Contacta al administrador para ampliarlo.',
  INVALID_TIER: 'El plan seleccionado no es válido.',
  INVALID_STATUS: 'El estado seleccionado no es válido.',

  // Validación del negocio
  SLUG_ALREADY_TAKEN: 'Ese enlace ya está en uso. Elige otro diferente.',
  INVALID_SLUG_FORMAT: 'El enlace solo puede tener letras, números, guiones y guiones bajos.',
  RESERVED_SLUG: 'Ese enlace está reservado por la plataforma. Elige otro.',
  INVALID_SOCIAL_ICON: 'La red social seleccionada no es válida.',
  MISSING_SOCIAL_NAME: 'La red social necesita un nombre.',
  MISSING_SOCIAL_URL: 'La red social necesita una URL.',
  INVALID_SOCIAL_URL: 'La URL debe empezar por http:// o https://.',
  MISSING_SERVICE_NAME: 'El producto o servicio necesita un nombre.',
  INVALID_SERVICE_PRICE: 'El precio del producto no es válido.',
  MISSING_CATALOG_ITEM_NAME: 'El producto del catálogo necesita un nombre.',
  INVALID_CATALOG_ITEM_PRICE: 'El precio del producto no es válido.',
  INVALID_CATALOG_ITEM_TYPE: 'El tipo debe ser producto o servicio.',
  NO_UPDATES_PROVIDED: 'No hay cambios para guardar.',

  // Límites y servidor
  COOLDOWN_ACTIVE: 'Espera unos segundos antes de solicitar otro código.',
  INTERNAL_SERVER_ERROR: 'El servidor tuvo un problema. Inténtalo de nuevo en unos minutos.',
  MISSING_JWT_SECRET_IN_ENVS: 'El servidor no está configurado correctamente. Contacta al administrador.',

  // Red y cliente
  NETWORK_ERROR: 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  REQUEST_TIMEOUT: 'La solicitud tardó demasiado. Revisa tu conexión e inténtalo de nuevo.',
  VALIDATION_ERROR: 'Revisa los datos ingresados e inténtalo de nuevo.',
  FORBIDDEN: 'No tienes permiso para realizar esta acción.',
  NOT_FOUND: 'No encontramos lo que buscabas.',
}

// Mensajes técnicos que algunos proveedores (Supabase, fetch) devuelven en
// inglés. Se traducen para no mostrarlos tal cual al usuario.
const RAW_ERROR_MESSAGES = {
  'Invalid login credentials': AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
  'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión.',
  'User already registered': AUTH_ERROR_MESSAGES.USER_ALREADY_EXISTS,
  'Password should be at least 6 characters': AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT,
  'Email rate limit exceeded': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'Failed to fetch': AUTH_ERROR_MESSAGES.NETWORK_ERROR,
  'NetworkError when attempting to fetch resource.': AUTH_ERROR_MESSAGES.NETWORK_ERROR,
  'Load failed': AUTH_ERROR_MESSAGES.NETWORK_ERROR,
}

const TECHNICAL_CODE = /^[A-Z0-9_]+$/

function isTechnicalMessage(value) {
  return typeof value === 'string' && TECHNICAL_CODE.test(value.trim())
}

/**
 * Devuelve el mensaje más específico posible para un error de auth.
 *
 * @param {unknown} error Error normalizado por `http.js` (ApiError) o cualquier excepción.
 * @param {string} [fallback] Mensaje cuando no hay información suficiente.
 * @returns {string}
 */
export function getAuthErrorMessage(
  error,
  fallback = 'No pudimos completar la operación. Inténtalo de nuevo.'
) {
  if (!error) return fallback

  const status = Number(error.status) || 0
  const code = typeof error.code === 'string' ? error.code.trim() : ''
  const message = typeof error.message === 'string' ? error.message.trim() : ''
  const retryAfter = Number(error.retryAfter ?? error.payload?.retryAfter) || 0

  // 1. Timeout explícito de http.js.
  if (code === 'REQUEST_TIMEOUT') {
    return AUTH_ERROR_MESSAGES.REQUEST_TIMEOUT
  }

  // 2. Demasiados intentos (rate limit / cooldown de recuperación).
  if (status === 429) {
    if (retryAfter > 0) {
      const seconds = Math.ceil(retryAfter)
      return `Demasiados intentos. Espera ${seconds} segundo${
        seconds === 1 ? '' : 's'
      } e inténtalo de nuevo.`
    }
    if (message && !isTechnicalMessage(message)) return message
    return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  }

  // 3. Códigos y mensajes conocidos del backend.
  if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code]
  if (message && AUTH_ERROR_MESSAGES[message]) {
    return AUTH_ERROR_MESSAGES[message]
  }

  // 4. Mensajes técnicos en inglés de Supabase o del navegador.
  if (code && RAW_ERROR_MESSAGES[code]) return RAW_ERROR_MESSAGES[code]
  if (message && RAW_ERROR_MESSAGES[message]) return RAW_ERROR_MESSAGES[message]

  // 5. Fallo de red (http.js usa status 0 cuando no hubo respuesta).
  if (status === 0) return AUTH_ERROR_MESSAGES.NETWORK_ERROR

  // 6. Errores del servidor: no exponemos detalles internos.
  if (status >= 500) return AUTH_ERROR_MESSAGES.INTERNAL_SERVER_ERROR

  // 7. Mensajes ya redactados en español por el backend.
  if (message && !isTechnicalMessage(message)) return message

  // 8. Fallback por status HTTP.
  if (status === 401) return AUTH_ERROR_MESSAGES.UNAUTHORIZED
  if (status === 403) return AUTH_ERROR_MESSAGES.FORBIDDEN
  if (status === 404) return AUTH_ERROR_MESSAGES.NOT_FOUND
  if ([400, 409, 422].includes(status)) {
    return AUTH_ERROR_MESSAGES.VALIDATION_ERROR
  }

  return fallback
}

/**
 * Alias usado por las pantallas de negocio (admin, catálogo). Comparte la
 * misma traducción para que todos los errores se muestren igual.
 */
export const getFriendlyErrorMessage = getAuthErrorMessage
