import { normalizeTheme } from '../constants/themeTemplates'

const BUSINESS_UPDATE_KEYS = [
  'name',
  'slug',
  'whatsapp',
  'category',
  'tagline',
  'photo',
  'isActive',
]

function cleanString(value) {
  return value === undefined || value === null ? '' : String(value)
}

/**
 * Convierte el resumen de sesión que devuelve el backend (login/register/me)
 * al objeto que guardamos en tokenStore y consumirá AuthContext.
 */
export function mapSessionUser(source = {}) {
  const nested = source.user && typeof source.user === 'object' ? source.user : null
  const user = nested || source

  const businessId = user.businessId ?? source.businessId ?? null

  return {
    uid: user.uid ?? source.uid ?? null,
    email: user.email ?? source.email ?? null,
    displayName: user.displayName ?? source.displayName ?? null,
    location: user.location ?? source.location ?? null,
    officeId: user.officeId ?? source.officeId ?? null,
    businessId,
    slug: user.slug ?? source.slug ?? null,
    role: user.role ?? source.role ?? 'operator',
    isAdmin: Boolean(user.isAdmin ?? source.isAdmin),
    status: user.status ?? source.status ?? null,
    tier: user.tier ?? source.tier ?? null,
    tierExpiresAt: user.tierExpiresAt ?? source.tierExpiresAt ?? null,
    tierDaysRemaining: user.tierDaysRemaining ?? source.tierDaysRemaining ?? null,
    catalogLimit: user.catalogLimit ?? source.catalogLimit ?? null,
    needsOnboarding:
      user.needsOnboarding ?? source.needsOnboarding ?? !businessId,
  }
}

/**
 * Normaliza la respuesta de autenticación a la sesión persistida.
 * El backend devuelve `accessToken`, `token` y `refreshToken`.
 */
export function mapAuthResponseToSession(payload = {}) {
  return {
    accessToken: payload.accessToken || payload.token || null,
    refreshToken: payload.refreshToken || null,
    user: mapSessionUser(payload),
  }
}

export function mapTheme(rawTheme) {
  const theme = normalizeTheme({ theme: rawTheme || {} })
  const preset = theme.preset || theme.id || 'cookies-classic'

  return {
    ...theme,
    id: theme.id || preset,
    preset,
  }
}

export function mapSocialLink(raw) {
  if (!raw) return null

  return {
    id: raw.id ?? null,
    icon: cleanString(raw.icon).toLowerCase(),
    name: raw.name || '',
    url: raw.url || '',
    sortOrder: raw.sortOrder ?? 0,
  }
}

export function mapService(raw) {
  if (!raw) return null

  return {
    id: raw.id,
    name: raw.name || '',
    price: Number(raw.price ?? 0),
    details: raw.details || raw.description || '',
    photo: raw.photo || '',
    photoPath: raw.photoPath || null,
    sortOrder: raw.sortOrder ?? 0,
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export function mapCatalogItem(raw) {
  if (!raw) return null

  const media = Array.isArray(raw.media)
    ? raw.media.map(mapMediaAsset).filter(Boolean)
    : []
  const firstPhoto = media.find((asset) => asset.isActive && asset.url)?.url || ''

  return {
    id: raw.id,
    name: raw.name || '',
    type: raw.type === 'product' ? 'product' : 'service',
    price: Number(raw.price ?? 0),
    description: raw.description || '',
    // Alias para reutilizar los componentes que ya esperan `details`.
    details: raw.description || '',
    // El backend ya adjunta `photo` desde media_assets; usamos media como
    // respaldo por si la respuesta viene de un endpoint que no lo hidrata.
    photo: raw.photo || firstPhoto,
    media,
    isActive: raw.isActive !== false,
    sortOrder: raw.sortOrder ?? 0,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export function mapMediaAsset(raw) {
  if (!raw) return null

  return {
    id: raw.id,
    ownerType: raw.ownerType,
    ownerId: raw.ownerId,
    kind: raw.kind,
    url: raw.url,
    path: raw.path ?? null,
    mimeType: raw.mimeType ?? null,
    sizeBytes: raw.sizeBytes ?? null,
    width: raw.width ?? null,
    height: raw.height ?? null,
    altText: raw.altText ?? null,
    sortOrder: raw.sortOrder ?? 0,
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

/**
 * Adapta el negocio del backend al contrato que ya usan las páginas
 * (theme, gradient, gradientPreset, socialLinks, services, photo...).
 */
export function mapBusiness(raw) {
  if (!raw) return null

  const theme = mapTheme(raw.theme)
  const services = Array.isArray(raw.services)
    ? raw.services.map(mapService).filter(Boolean)
    : []
  const socialLinks = Array.isArray(raw.socialLinks)
    ? raw.socialLinks.map(mapSocialLink).filter(Boolean)
    : []
  const media = Array.isArray(raw.media)
    ? raw.media.map(mapMediaAsset).filter(Boolean)
    : []

  // El modelo del backend ya adjunta `photo` y `media` a cada ítem del
  // catálogo. mapCatalogItem conserva ambos campos.
  const catalogItems = Array.isArray(raw.catalogItems)
    ? raw.catalogItems.map(mapCatalogItem).filter(Boolean)
    : []

  return {
    ...raw,
    name: raw.name || '',
    slug: raw.slug || '',
    whatsapp: cleanString(raw.whatsapp),
    category: raw.category || '',
    tagline: raw.tagline || '',
    photo: raw.photo || '',
    theme,
    gradient: raw.gradient || theme.navbar,
    gradientPreset: raw.gradientPreset || theme.preset,
    socialLinks,
    services,
    servicesCount: raw.servicesCount ?? services.length,
    catalogItems,
    catalogItemsCount: raw.catalogItemsCount ?? catalogItems.length,
    media,
    mediaCount: raw.mediaCount ?? media.length,
    isActive: raw.isActive !== false,
    status: raw.status || 'pending_approval',
  }
}

export function mapPublicBusiness(raw) {
  return mapBusiness(raw)
}

/**
 * Payload de actualización del negocio. Solo incluye las claves enviadas,
 * para que un PATCH parcial no borre datos existentes.
 */
export function toBusinessUpdatePayload(input = {}) {
  const payload = {}

  for (const key of BUSINESS_UPDATE_KEYS) {
    if (key in input) payload[key] = input[key]
  }

  if (input.theme) {
    Object.assign(payload, toThemePayload(input.theme))
  } else {
    if ('gradient' in input) payload.gradient = input.gradient
    if ('gradientPreset' in input) payload.gradientPreset = input.gradientPreset
  }

  return payload
}

export function toThemePayload(theme = {}) {
  const normalized = mapTheme(theme)

  return {
    theme: normalized,
    gradient: theme.gradient || normalized.navbar,
    gradientPreset: theme.gradientPreset || normalized.preset,
  }
}

export function toSocialLinkPayload(link = {}) {
  return {
    icon: cleanString(link.icon).toLowerCase(),
    name: cleanString(link.name).trim(),
    url: cleanString(link.url).trim(),
  }
}

export function toServicePayload(input = {}) {
  const payload = {}

  if ('name' in input) payload.name = cleanString(input.name).trim()
  if ('price' in input) payload.price = Number(input.price ?? 0)
  if ('details' in input || 'description' in input) {
    payload.details = cleanString(input.details ?? input.description).trim()
  }
  if ('photo' in input) payload.photo = input.photo || null
  if ('isActive' in input) payload.isActive = Boolean(input.isActive)
  if ('sortOrder' in input) payload.sortOrder = Number(input.sortOrder ?? 0)

  return payload
}

export function toCatalogItemPayload(input = {}) {
  const payload = {}

  if ('name' in input) payload.name = cleanString(input.name).trim()
  if ('type' in input) payload.type = input.type === 'product' ? 'product' : 'service'
  if ('price' in input) payload.price = Number(input.price ?? 0)
  if ('description' in input || 'details' in input) {
    payload.description = cleanString(input.description ?? input.details).trim()
  }
  if ('isActive' in input) payload.isActive = Boolean(input.isActive)
  if ('sortOrder' in input) payload.sortOrder = Number(input.sortOrder ?? 0)

  return payload
}

/**
 * Devuelve los ítems que debe pintar el catálogo público.
 *
 * `catalog_items` es el modelo nuevo; `services` queda como respaldo para
 * negocios antiguos que todavía no migraron sus datos.
 *
 * @returns {{ model: 'catalog_items'|'services', items: Array }}
 */
export function getBusinessItems(business) {
  if (Array.isArray(business?.catalogItems) && business.catalogItems.length > 0) {
    return { model: 'catalog_items', items: business.catalogItems }
  }

  return { model: 'services', items: Array.isArray(business?.services) ? business.services : [] }
}
