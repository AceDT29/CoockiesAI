import { http } from './http'

/**
 * Panel de superadministración.
 * Requiere un access token con rol admin/superadmin.
 */
export const adminService = {
  async getMetrics() {
    const payload = await http.get('/api/admin/metrics')
    return payload?.metrics || {}
  },

  async listOffices() {
    const payload = await http.get('/api/admin/offices')

    return {
      offices: Array.isArray(payload?.offices) ? payload.offices : [],
      total: payload?.total ?? 0,
    }
  },

  async updateRole(officeId, role) {
    const payload = await http.patch(
      `/api/admin/offices/${encodeURIComponent(officeId)}/role`,
      { role }
    )
    return payload?.office || null
  },

  async updateStatus(officeId, { status, reason } = {}) {
    const body = {}
    if (status) body.status = status
    if (reason) body.reason = reason

    const payload = await http.patch(
      `/api/admin/offices/${encodeURIComponent(officeId)}/status`,
      body
    )
    return payload?.office || null
  },

  async updateTier(officeId, tier) {
    const payload = await http.patch(
      `/api/admin/offices/${encodeURIComponent(officeId)}/tier`,
      { tier }
    )
    return payload?.office || null
  },

  async approveOffice(officeId) {
    const payload = await http.patch(
      `/api/admin/offices/${encodeURIComponent(officeId)}/approve`
    )
    return payload?.office || null
  },

  async deleteOffice(officeId) {
    const payload = await http.delete(
      `/api/admin/offices/${encodeURIComponent(officeId)}`
    )
    return payload?.message || 'OFFICE_DELETED'
  },
}
