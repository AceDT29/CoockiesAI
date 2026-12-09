/**
 * Punto único de entrada de la capa de servicios.
 *
 * Uso:
 *   import { authService, businessService } from '../services'
 *
 * En desarrollo, Vite hace proxy de /api hacia http://localhost:5000
 * (ver vite.config.js). En producción define VITE_API_URL.
 */
export { API_BASE_URL, IS_DEV, REQUEST_TIMEOUT_MS } from './config'
export { ApiError, extractErrorMessage, normalizeApiError } from './errors'
export {
  getSession,
  notifySessionExpired,
  SESSION_CHANGE_EVENT,
  SESSION_EXPIRED_EVENT,
  tokenStore,
} from './tokenStore'
export {
  mapAuthResponseToSession,
  mapBusiness,
  mapCatalogItem,
  mapMediaAsset,
  mapPublicBusiness,
  mapService,
  mapSessionUser,
  mapSocialLink,
  mapTheme,
  getBusinessItems,
  toBusinessUpdatePayload,
  toCatalogItemPayload,
  toServicePayload,
  toSocialLinkPayload,
  toThemePayload,
} from './adapters'

export { authService } from './authService'
export { adminService } from './adminService'
export { businessService } from './businessService'
export { http, refreshAccessToken, request } from './http'
export { publicService } from './publicService'
export { qrService } from './qrService'
