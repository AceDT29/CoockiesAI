export const BUSINESS_STATUS_LABELS = {
  pending_approval: 'Pendiente de aprobación',
  trial: 'Período de prueba',
  active: 'Activo',
  suspended: 'Suspendido',
  expired: 'Vencido',
}

const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Correo electrónico o contraseña incorrectos.',
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con este correo electrónico.',
  MISSING_EMAIL_OR_PASSWORD: 'Completa el correo y la contraseña.',
  MISSING_EMAIL: 'Ingresa tu correo electrónico.',
  MISSING_TOKEN_OR_PASSWORD: 'El enlace o código de recuperación no es válido.',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 6 caracteres.',
  BUSINESS_NOT_FOUND: 'No encontramos el negocio asociado a esta cuenta.',
  BUSINESS_SUSPENDED_OR_EXPIRED: 'La cuenta está suspendida o vencida.',
  SLUG_ALREADY_TAKEN: 'Ese enlace ya está en uso. Elige otro diferente.',
  INVALID_SLUG_FORMAT:
    'El enlace solo puede tener letras, números, guiones y guiones bajos.',
  RESERVED_SLUG: 'Ese enlace está reservado por la plataforma. Elige otro.',
  USER_ALREADY_HAS_BUSINESS: 'Esta cuenta ya tiene un negocio registrado.',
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
  INTERNAL_SERVER_ERROR: 'Ocurrió un error en el servidor. Inténtalo de nuevo.',
}

export function getFriendlyErrorMessage(error) {
  if (!error) return 'Ocurrió un error inesperado.'
  if (error.code && ERROR_MESSAGES[error.code]) return ERROR_MESSAGES[error.code]
  if (error.message && ERROR_MESSAGES[error.message]) {
    return ERROR_MESSAGES[error.message]
  }
  return error.message || 'Ocurrió un error inesperado.'
}
