/**
 * Configuración central de la API.
 *
 * En desarrollo se deja vacío para usar el proxy de Vite (`/api` -> localhost:5000)
 * y evitar problemas de CORS. En producción se define VITE_API_URL con la URL
 * pública del backend (o se despliega el frontend detrás del mismo dominio).
 */
const configuredBaseUrl = (import.meta.env.VITE_API_URL || '').trim();

export const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '');

export const REQUEST_TIMEOUT_MS = Number(
  import.meta.env.VITE_API_TIMEOUT_MS || 15000
);

export const IS_DEV = Boolean(import.meta.env.DEV);
