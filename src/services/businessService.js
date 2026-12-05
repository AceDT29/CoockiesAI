import { API_BASE_URL } from './config'
import { http } from './http'
import { IMAGE_PRESETS, convertImageToWebp } from '../utils/imageConversion'
import {
  mapBusiness,
  mapCatalogItem,
  mapMediaAsset,
  mapService,
  mapSocialLink,
  toBusinessUpdatePayload,
  toCatalogItemPayload,
  toServicePayload,
  toSocialLinkPayload,
  toThemePayload,
} from './adapters'

function unwrapBusiness(payload) {
  return mapBusiness(payload?.business)
}

function unwrapService(payload) {
  return mapService(payload?.service)
}

function unwrapCatalogItem(payload) {
  return mapCatalogItem(payload?.item)
}

/**
 * Convierte una URL relativa del backend en absoluta para poder descargarla
 * de nuevo (por ejemplo, las fotos del catálogo legacy durante la migración).
 */
function resolveMediaUrl(url) {
  const value = String(url || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/')) return `${API_BASE_URL}${value}`
  return `${API_BASE_URL}/${value}`
}

function listFrom(payload, key, mapper) {
  const collection = Array.isArray(payload?.[key]) ? payload[key] : []
  return collection.map(mapper).filter(Boolean)
}

function buildOnboardingPayload(input = {}) {
  const payload = {}

  for (const key of ['name', 'slug', 'whatsapp', 'category', 'tagline', 'photo']) {
    if (key in input) payload[key] = input[key]
  }

  if (input.theme) Object.assign(payload, toThemePayload(input.theme))

  return payload
}

/**
 * Panel del negocio autenticado (tenant resuelto por el backend desde el JWT).
 * Todas las funciones devuelven objetos ya adaptados al contrato del frontend.
 */
export const businessService = {
  // ── Onboarding / slug ──────────────────────────────────────────
  async checkSlugAvailability(slug) {
    const payload = await http.get('/api/business/slug-availability', {
      query: { slug },
    })

    return {
      available: Boolean(payload?.available),
      normalizedSlug: payload?.normalizedSlug || '',
      reason: payload?.reason || null,
    }
  },

  async createBusiness(input = {}) {
    const payload = await http.post(
      '/api/business/onboarding',
      buildOnboardingPayload(input)
    )
    return unwrapBusiness(payload)
  },

  // ── Perfil y tema ──────────────────────────────────────────────
  async getMyBusiness() {
    const payload = await http.get('/api/business/me')
    return unwrapBusiness(payload)
  },

  async updateMyBusiness(input = {}) {
    const payload = await http.patch(
      '/api/business/me',
      toBusinessUpdatePayload(input)
    )
    return unwrapBusiness(payload)
  },

  async updateTheme(theme) {
    const payload = await http.put(
      '/api/business/me/theme',
      toThemePayload(theme)
    )
    return unwrapBusiness(payload)
  },

  // ── Redes sociales ─────────────────────────────────────────────
  async listSocialLinks() {
    const payload = await http.get('/api/business/me/social-links')
    return listFrom(payload, 'links', mapSocialLink)
  },

  async replaceSocialLinks(links = []) {
    const payload = await http.put('/api/business/me/social-links', {
      links: links.map(toSocialLinkPayload),
    })
    return listFrom(payload, 'links', mapSocialLink)
  },

  async addSocialLink(link) {
    const current = await businessService.listSocialLinks()
    return businessService.replaceSocialLinks([...current, link])
  },

  async removeSocialLink(linkId) {
    const current = await businessService.listSocialLinks()
    return businessService.replaceSocialLinks(
      current.filter((link) => String(link.id) !== String(linkId))
    )
  },

  // ── Servicios (modelo legacy que aún usa el frontend) ──────────
  async listServices() {
    const payload = await http.get('/api/business/me/services')
    return listFrom(payload, 'services', mapService)
  },

  async createService(input) {
    const payload = await http.post(
      '/api/business/me/services',
      toServicePayload(input)
    )
    return unwrapService(payload)
  },

  async updateService(serviceId, input) {
    const payload = await http.patch(
      `/api/business/me/services/${encodeURIComponent(serviceId)}`,
      toServicePayload(input)
    )
    return unwrapService(payload)
  },

  async deleteService(serviceId) {
    const payload = await http.delete(
      `/api/business/me/services/${encodeURIComponent(serviceId)}`
    )
    return payload?.message || 'SERVICE_DELETED'
  },

  async replaceServices(services = []) {
    const payload = await http.put('/api/business/me/services', {
      services: services.map(toServicePayload),
    })
    return listFrom(payload, 'services', mapService)
  },

  // ── Catálogo nuevo (productos y servicios) ─────────────────────
  async listCatalogItems() {
    const payload = await http.get('/api/business/me/catalog-items')
    return listFrom(payload, 'items', mapCatalogItem)
  },

  async createCatalogItem(input) {
    const payload = await http.post(
      '/api/business/me/catalog-items',
      toCatalogItemPayload(input)
    )
    return unwrapCatalogItem(payload)
  },

  async updateCatalogItem(itemId, input) {
    const payload = await http.patch(
      `/api/business/me/catalog-items/${encodeURIComponent(itemId)}`,
      toCatalogItemPayload(input)
    )
    return unwrapCatalogItem(payload)
  },

  async deleteCatalogItem(itemId) {
    const payload = await http.delete(
      `/api/business/me/catalog-items/${encodeURIComponent(itemId)}`
    )
    return payload?.message || 'CATALOG_ITEM_DELETED'
  },

  async replaceCatalogItems(items = []) {
    const payload = await http.put('/api/business/me/catalog-items', {
      items: items.map(toCatalogItemPayload),
    })
    return listFrom(payload, 'items', mapCatalogItem)
  },

  // ── Logo y fotos de servicio ───────────────────────────────────
  async uploadLogo(file) {
    const optimized = await convertImageToWebp(file, IMAGE_PRESETS.logo)
    const payload = await http.upload('/api/business/me/uploads/logo', optimized)
    return {
      url: payload?.url || '',
      path: payload?.path || null,
      business: unwrapBusiness(payload),
    }
  },

  async deleteLogo() {
    const payload = await http.delete('/api/business/me/uploads/logo')
    return unwrapBusiness(payload)
  },

  async uploadServicePhoto(serviceId, file) {
    const optimized = await convertImageToWebp(file, IMAGE_PRESETS.photo)
    const payload = await http.upload(
      `/api/business/me/services/${encodeURIComponent(serviceId)}/photo`,
      optimized
    )
    return {
      url: payload?.url || '',
      path: payload?.path || null,
      service: unwrapService(payload),
    }
  },

  async deleteServicePhoto(serviceId) {
    const payload = await http.delete(
      `/api/business/me/services/${encodeURIComponent(serviceId)}/photo`
    )
    return unwrapService(payload)
  },

  // ── Galería / media assets ─────────────────────────────────────
  async listMedia({ ownerType, ownerId } = {}) {
    const payload = await http.get('/api/business/me/media', {
      query: { ownerType, ownerId },
    })
    return listFrom(payload, 'media', mapMediaAsset)
  },

  /**
   * Sube una imagen a la galería del negocio, de un servicio o de un ítem
   * del catálogo. El cuerpo va como binario, no multipart.
   */
  async uploadMedia(file, meta = {}) {
    const optimized = await convertImageToWebp(file, IMAGE_PRESETS.catalog)
    const payload = await http.upload('/api/business/me/media', optimized, {
      query: {
        ownerType: meta.ownerType || 'business',
        ownerId: meta.ownerId,
        kind: meta.kind,
        altText: meta.altText,
        width: meta.width,
        height: meta.height,
        sortOrder: meta.sortOrder,
      },
    })

    return mapMediaAsset(payload?.asset)
  },

  async updateMedia(assetId, updates = {}) {
    const body = {}

    if ('altText' in updates) body.altText = updates.altText
    if ('sortOrder' in updates) body.sortOrder = updates.sortOrder
    if ('isActive' in updates) body.isActive = updates.isActive

    const payload = await http.patch(
      `/api/business/me/media/${encodeURIComponent(assetId)}`,
      body
    )
    return mapMediaAsset(payload?.asset)
  },

  /**
   * Descarga una imagen ya existente (por ejemplo la foto de un servicio
   * legacy) y la vuelve a subir como media asset del nuevo catálogo.
   * Es best-effort: si la descarga falla, el ítem se migra sin foto.
   */
  async uploadMediaFromUrl(url, meta = {}) {
    const target = resolveMediaUrl(url)
    if (!target) throw new Error('MISSING_MEDIA_URL')

    const response = await fetch(target)
    if (!response.ok) {
      throw new Error(`MEDIA_FETCH_FAILED_${response.status}`)
    }

    const blob = await response.blob()
    const extension = (blob.type.split('/')[1] || 'jpg').split('+')[0]
    const body =
      typeof File !== 'undefined'
        ? new File([blob], `legacy-${meta.ownerId || Date.now()}.${extension}`, {
            type: blob.type || 'image/jpeg',
          })
        : blob

    return businessService.uploadMedia(body, meta)
  },

  async deleteMedia(assetId) {
    const payload = await http.delete(
      `/api/business/me/media/${encodeURIComponent(assetId)}`
    )
    return payload?.message || 'MEDIA_DELETED'
  },
}
