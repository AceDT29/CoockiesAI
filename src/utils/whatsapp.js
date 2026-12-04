/**
 * Utilidades para compartir ítems del catálogo por WhatsApp.
 *
 * El enlace de cada ítem usa el `id` que ya devuelve el backend, por lo que
 * no hace falta añadir campos nuevos al modelo `catalog_items`.
 */

const configuredAppUrl = (import.meta.env.VITE_PUBLIC_APP_URL || '')
  .trim()
  .replace(/\/+$/, '')

// En desarrollo, Vite define esta variable con la IP de la máquina para que
// los enlaces generados desde `localhost` también funcionen en el móvil.
// En producción queda vacía.
const devLanHost =
  typeof __DEV_LAN_HOST__ !== 'undefined' ? String(__DEV_LAN_HOST__ || '') : ''

function isLocalHostname(hostname) {
  return [
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    '::1',
    '[::1]',
  ].includes(String(hostname || '').toLowerCase())
}

export function normalizeWhatsappNumber(value) {
  return String(value || '').replace(/\D/g, '')
}

/**
 * URL base que deben usar los enlaces compartidos.
 *
 * Prioridad:
 * 1. `VITE_PUBLIC_APP_URL` (dominio público configurado).
 * 2. IP de red local en desarrollo, para que el enlace funcione en el móvil
 *    aunque la app se abra como `localhost`.
 * 3. Origen actual del navegador.
 */
export function getPublicBaseUrl() {
  if (configuredAppUrl) return configuredAppUrl
  if (typeof window === 'undefined') return ''

  const { protocol, hostname, port } = window.location

  if (devLanHost && isLocalHostname(hostname)) {
    return `${protocol}//${devLanHost}${port ? `:${port}` : ''}`
  }

  return window.location.origin
}

/**
 * Convierte una ruta relativa en absoluta para que el enlace funcione al
 * compartirlo por WhatsApp.
 */
export function toAbsoluteUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path

  const baseUrl = getPublicBaseUrl()
  if (!baseUrl) return path

  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * Indica si una URL solo es accesible desde la máquina/red local.
 */
export function isLocalUrl(url) {
  if (!url) return false

  try {
    const { hostname } = new URL(url)
    if (isLocalHostname(hostname)) return true

    const parts = hostname.split('.').map(Number)
    if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part))) {
      return false
    }

    return (
      parts[0] === 10 ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
    )
  } catch {
    return false
  }
}

/**
 * Ruta pública y única de un ítem dentro del catálogo de un negocio.
 */
export function getCatalogItemPath(slug, itemId) {
  if (!slug || itemId === undefined || itemId === null || itemId === '') {
    return ''
  }
  return `/${encodeURIComponent(slug)}/catalogo/${encodeURIComponent(itemId)}`
}

export function buildItemWhatsappMessage(item, itemUrl) {
  const name = String(item?.name || 'este producto').trim()
  const details = String(item?.details ?? item?.description ?? '').trim()
  const price = Number(item?.price ?? 0).toFixed(2)

  const lines = [`Hola, quiero pedir: *${name}*`, `Precio: $${price} USD`]

  if (details) {
    const shortDetails = details.length > 180 ? `${details.slice(0, 177)}...` : details
    lines.push(`Detalles: ${shortDetails}`)
  }

  const absoluteUrl = toAbsoluteUrl(itemUrl)
  if (absoluteUrl) {
    lines.push('', `Ver producto: ${absoluteUrl}`)
  }

  return lines.join('\n')
}

export function buildItemWhatsappUrl({ whatsapp, item, itemUrl }) {
  const number = normalizeWhatsappNumber(whatsapp)
  if (!number) return ''

  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildItemWhatsappMessage(item, itemUrl)
  )}`
}
