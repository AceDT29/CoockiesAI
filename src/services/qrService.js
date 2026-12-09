import { http } from './http'

function normalizeDaily(daily) {
  if (!Array.isArray(daily)) return []

  return daily
    .map((entry) => ({
      date: String(entry?.date || '').slice(0, 10),
      count: Math.max(0, Number(entry?.count) || 0),
    }))
    .filter((entry) => entry.date)
}

function normalizeScans(scans) {
  if (!scans) return null

  return {
    days: Number(scans.days) || 30,
    total: Math.max(0, Number(scans.total) || 0),
    daily: normalizeDaily(scans.daily),
  }
}

/**
 * Enlaces cortos de QR y métricas agregadas (Nivel 1).
 *
 * El QR codifica `/q/:code`, un enlace estable que no cambia cuando cambia
 * el slug del negocio. Los escaneos se cuentan por día y de forma anónima.
 */
export const qrService = {
  /**
   * Devuelve el enlace corto del negocio autenticado (lo crea si no existe).
   * @returns {Promise<{code: string, path: string, scans: Object|null}>}
   */
  async getMyQr() {
    const payload = await http.get('/api/business/me/qr-link')
    const qr = payload?.qr

    if (!qr?.code || !qr?.path) {
      throw new Error('INVALID_QR_PAYLOAD')
    }

    return {
      code: String(qr.code),
      path: String(qr.path),
      scans: normalizeScans(qr.scans),
    }
  },

  /**
   * Resuelve un código público a la ruta del catálogo y cuenta el escaneo.
   * @param {string} code
   * @returns {Promise<string>} Ruta interna, por ejemplo `/mi-negocio/catalogo`.
   */
  async resolve(code) {
    const cleanCode = String(code || '').trim()
    if (!cleanCode) return ''

    const payload = await http.get(
      `/api/public/qr/${encodeURIComponent(cleanCode)}`,
      { auth: false }
    )

    return typeof payload?.path === 'string' ? payload.path : ''
  },
}
