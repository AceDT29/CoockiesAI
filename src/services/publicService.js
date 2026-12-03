import { http } from './http'
import { mapPublicBusiness } from './adapters'

/**
 * Vista pública (invitados) del negocio por slug.
 * El backend solo devuelve tenants con estado trial o active.
 */
export const publicService = {
  async getBusinessBySlug(slug) {
    if (!slug || !String(slug).trim()) return null

    const payload = await http.get(
      `/api/public/businesses/${encodeURIComponent(String(slug).trim())}`,
      { auth: false }
    )

    return mapPublicBusiness(payload?.business)
  },
}
