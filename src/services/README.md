# Servicios de API

Capa única de comunicación con `CocoteroAIServer`. Las páginas y contextos
deben importar desde aquí, nunca llamar a `fetch` directamente.

```js
import {
  authService,
  businessService,
  publicService,
  adminService,
  tokenStore,
  ApiError,
} from '../services'
```

## Mapa de endpoints

| Servicio | Endpoint |
|---|---|
| `authService.login` | `POST /api/auth/login` |
| `authService.register` | `POST /api/auth/register` |
| `authService.me` | `GET /api/auth/return-user` |
| `authService.refresh` | `POST /api/auth/refresh` |
| `authService.logout` | `POST /api/auth/logout` |
| `authService.logoutAll` | `POST /api/auth/logout-all` |
| `authService.forgotPassword` | `POST /api/auth/forgot-password` |
| `authService.verifyResetCode` | `POST /api/auth/verify-reset-code` |
| `authService.verifyResetToken` | `GET /api/auth/verify-reset-token` |
| `authService.resetPassword` | `POST /api/auth/reset-password` |
| `businessService.checkSlugAvailability` | `GET /api/business/slug-availability` |
| `businessService.createBusiness` | `POST /api/business/onboarding` |
| `businessService.getMyBusiness` | `GET /api/business/me` |
| `businessService.updateMyBusiness` | `PATCH /api/business/me` |
| `businessService.updateTheme` | `PUT /api/business/me/theme` |
| `businessService.list/replaceSocialLinks` | `GET/PUT /api/business/me/social-links` |
| `businessService.list/create/update/delete/replaceServices` | `/api/business/me/services` |
| `businessService.list/create/update/delete/replaceCatalogItems` | `/api/business/me/catalog-items` |
| `businessService.uploadLogo` / `deleteLogo` | `/api/business/me/uploads/logo` |
| `businessService.uploadServicePhoto` / `deleteServicePhoto` | `/api/business/me/services/:id/photo` |
| `businessService.list/upload/update/deleteMedia` | `/api/business/me/media` |
| `publicService.getBusinessBySlug` | `GET /api/public/businesses/:slug` |
| `adminService.*` | `/api/admin/*` |
| `http.*` | Cliente genérico con Bearer + refresh |

## Notas

- Las subidas de imagen (`uploadLogo`, `uploadServicePhoto`, `uploadMedia`)
  convierten JPG/PNG/AVIF a WebP y redimensionan antes de enviar, usando
  `src/utils/imageConversion.js` (`browser-image-compression` cargado de forma
  diferida). Si la conversión falla o no reduce el peso, se sube el original.
  El catálogo usa un preset de alta calidad: hasta 2560 px, calidad 0.94 y
  4 MB máximo.
- `http` renueva el access token automáticamente ante un `401` (una sola
  renovación en vuelo) y reintenta la petición una vez.
- Si el servidor rechaza el refresh (400/401/403), limpia la sesión y emite
  `cocoteroai:session-expired`. Un fallo de red o un 5xx conserva la sesión.
- Las funciones de negocio devuelven objetos ya adaptados con `mapBusiness`,
  `mapService`, `mapCatalogItem`, etc.
- Las subidas usan el `File` original (binario), no data URLs base64.
- El detalle de riesgos y fases de integración está en
  [`docs/INTEGRACION_BACKEND.md`](../../docs/INTEGRACION_BACKEND.md).
