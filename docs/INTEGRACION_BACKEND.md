# Integración frontend ↔ backend

Documento de trabajo para conectar `CookiesAI` (React/Vite) con
`CookiesAIServer` (Express/Supabase).

## 1. Estado de partida

| Proyecto | Estado |
|---|---|
| Frontend | Migrado a la API real: `AuthContext` es la fuente de verdad, el token se guarda en `tokenStore` y las páginas consumen `src/services`. Sin contraseñas ni negocios en `localStorage`. |
| Backend | Implementación real: Supabase Auth/Postgres/Storage, JWT de 15 min, refresh tokens rotativos, multi-tenant, catálogo, media y panel admin. |
| Integración | Inexistente. La única coincidencia es la forma de algunos objetos (`slug`, `theme`, `services`). |

La capa creada en `src/services` es el único punto que conoce URLs, tokens y
formas del backend. Las páginas y contextos deben consumir esa capa, nunca
`fetch` directamente.

## 1.1 Estado de la integración

- [x] `tokenStore` solo persiste tokens; no guarda usuario, contraseña ni negocios.
- [x] `AuthContext` restaura la sesión con `authService.me()` y carga el negocio
  completo desde `/api/business/me`.
- [x] Login y registro llaman a la API real y redirigen según el estado de la cuenta.
- [x] Vista `/pendiente` para `pending_approval`, `suspended` y `expired`, con
  botón para revisar el estado y acceso al panel mientras se espera aprobación.
- [x] `AdminPage` guarda perfil, tema, redes y catálogo contra el backend; el logo
  y las fotos se suben como binario, y el slug se valida en vivo con
  `/api/business/slug-availability`.
- [x] `HomePage` y `CatalogPage` resuelven negocios propios o públicos por slug y
  pintan `catalog_items` (con respaldo en `services` legacy).
- [x] Migración de `services` legacy a `catalog_items` desde el panel, idempotente
  por nombre y con traspaso de fotos best-effort. El alta de un producto en un
  negocio legacy dispara la migración antes de crear.
- [x] `DataContext` eliminado: ya no hay una segunda fuente de verdad.

## 2. Capa de servicios

```
src/services/
├── config.js          # VITE_API_URL, timeout
├── errors.js          # ApiError normalizado
├── tokenStore.js      # access/refresh token (localStorage)
├── http.js            # fetch, timeout, Bearer, refresh automático
├── adapters.js        # backend ⇄ contrato que ya usan las páginas
├── authService.js     # login, registro, sesión, OTP
├── businessService.js # perfil, tema, redes, servicios, catálogo, media
├── publicService.js   # vista pública por slug
├── adminService.js    # métricas y gestión de cuentas
└── index.js           # barrel de importación
```

### Flujo de sesión

1. `authService.login()` o `register()` guardan únicamente `accessToken` y
   `refreshToken` en `tokenStore`. El perfil y el negocio viven en memoria en
   `AuthContext` y se reconstruyen con `authService.me()`.
2. `http` añade `Authorization: Bearer <accessToken>` a cada petición.
3. Si el backend responde `401`, `http` llama una sola vez a
   `/api/auth/refresh` (single-flight), rota el refresh token y reintenta la
   petición original.
4. Si el servidor rechaza el refresh (400/401/403), se limpia la sesión y se
   emite `cookiesai:session-expired` para que la UI redirija al login. Un fallo
   de red o un 5xx no expulsa al usuario.
5. `logout()` revoca el refresh token en el servidor y limpia el cliente.

### Ejemplo

```js
import { authService, businessService } from '../services'

const { session } = await authService.login({
  email: 'negocio@ejemplo.com',
  password: '...',
  rememberMe: true,
})

const business = await businessService.getMyBusiness()
await businessService.updateTheme(theme)
await businessService.uploadLogo(file)
```

### Desarrollo local

1. Backend en `http://localhost:5000` (por defecto).
2. `.env` del frontend (opcional, ver `.env.example`):
   ```env
   VITE_API_PROXY_TARGET=http://localhost:5000
   ```
3. `npm run dev`: Vite redirige `/api` al backend y evita CORS.
4. En producción, definir `VITE_API_URL` con el origen del backend.

## 3. Riesgos detectados

### Críticos

1. **Contraseñas en `localStorage`.** `AuthContext` guarda `password` dentro de
   `cookiesai_businesses`. Cualquier XSS o extensión puede leerlas. Al integrar
   hay que eliminar el campo y migrar/descartar los datos locales.
2. **Tokens en `localStorage`.** La capa actual los guarda ahí porque el backend
   devuelve JSON. Es aceptable como paso intermedio, pero la solución robusta
   son cookies `httpOnly` + `SameSite` emitidas por el backend. `tokenStore` es
   el único punto a cambiar.
3. **Dos fuentes de verdad.** `AuthContext` y `DataContext` mantienen negocios,
   servicios y sesión en paralelo. Si se conecta solo uno, la UI se
   desincroniza. Hay que consolidar en `AuthContext` (o un `BusinessContext`)
   antes de retirar `localStorage`.

### Altos

4. **Registro en dos pasos.** `POST /api/auth/register` crea la cuenta y un
   tenant mínimo (`name`, `slug`, estado `pending_approval`), pero no guarda
   WhatsApp, categoría, eslogan, tema ni logo. Tras registrarse hay que llamar
   a `PATCH /api/business/me` y subir el logo como binario.
5. **Aprobación manual.** Un negocio recién registrado queda en
   `pending_approval`; su vista pública devuelve 404 hasta que un admin lo pase
   a `trial` o `active`. La UI debe mostrar ese estado, no un error genérico.
6. **Fotos base64.** El frontend guarda logos/fotos como data URLs. El backend
   espera binario (máx. 5 MB, JPEG/PNG/WebP/AVIF validado por magic bytes). Hay
   que enviar el `File` original, no la data URL.
7. **Doble modelo de catálogo.** `services` es legacy y `catalog_items` es el
   modelo nuevo. `mapBusiness` expone ambos; hay que decidir cuál pinta cada
   vista para no duplicar ítems.

### Medios

8. **Rotación de refresh tokens.** El backend revoca el token anterior en cada
   refresh. Si dos pestañas refrescan a la vez con el mismo token, una falla.
   `http.js` evita el problema dentro de una pestaña; entre pestañas hace falta
   `BroadcastChannel` o almacenamiento compartido con bloqueo.
9. **Rate limits.** Login/registro: 30/15 min por IP. Recuperación: cooldown de
   60 s y 5 intentos por código. La UI debe leer `retryAfter` y mostrar cuenta
   atrás.
10. **CORS.** El backend solo permite `http://localhost:5173` y `FRONTEND_URL`.
    El proxy de Vite evita CORS en desarrollo, pero en producción hay que
    configurar `FRONTEND_URL` o servir el frontend desde el mismo origen.
11. **Timeout de subida.** El timeout global es 15 s; `http.upload` usa 60 s.
    Ajustar según tamaño de imagen y red.
12. **Slug reservado/duplicado.** El backend reserva `login`, `register`,
    `admin`, `catalogo`, `feed`, `demo`, etc. y añade sufijo aleatorio si hay
    colisión durante el registro. La UI no debe asumir que el slug enviado se
    conservó: leer siempre el `slug` devuelto.
13. **Estados y trial.** `trial`, `active`, `suspended`, `expired` y
    `pending_approval` no son intercambiables. Suspender un negocio no borra
    datos, pero oculta la vista pública.
14. **Backend sin git.** `CookiesAIServer` no está dentro de un repositorio.
    Antes de tocarlo conviene `git init` y un `.gitignore` para `.env`.

### Bajos

15. **`.env.example` del backend desactualizado** (referencias a otro proyecto,
    `BACKEND_URL`, textos de "oficinas"). No afecta al frontend, pero confunde.
16. **Moneda y formato.** `price` es numérico sin moneda; el frontend muestra
    precios sin símbolo consistente. Definir moneda por negocio o global.
17. **WhatsApp.** El backend guarda solo dígitos; el frontend debe pedir código
    de país y no anteponer `+` en el valor persistido.
18. **Datos de demo.** La cuenta `demo@cookiesai.com` solo existe en
    `localStorage`; no existe en Supabase. Al integrar, el botón "Usar cuenta
    Demo" debe apuntar a una cuenta real de pruebas o desaparecer.

## 4. Plan de integración sugerido

### Fase 1 — Servicios (hecho)

- Cliente HTTP, errores, tokens, refresh automático.
- Servicios de auth, negocio, público y admin.
- Adaptadores de tema, servicios, catálogo, redes y media.
- Proxy de Vite y `.env.example`.

### Fase 2 — Sesión real

- Reescribir `AuthContext` sobre `authService` + `tokenStore`.
- Escuchar `SESSION_CHANGE_EVENT` y `SESSION_EXPIRED_EVENT`.
- Eliminar `password` y la lista de negocios de `localStorage`.
- Al arrancar: si hay refresh token, llamar a `authService.me()`.

### Fase 3 — Panel del negocio

- Sustituir mutaciones de `AuthContext`/`DataContext` por
  `businessService.*`.
- Subir logo y fotos con el `File` original.
- Pintar el estado (`pending_approval`, `trial`, etc.) en el panel.
- Unificar `services` y `catalog_items` en la UI.

### Fase 4 — Vista pública

- `HomePage` y `CatalogPage` por slug deben usar `publicService`.
- Manejar 404 (no publicado) y estados de carga/error.
- Cachear la respuesta 60 s (el backend ya envía `Cache-Control`).

### Fase 5 — Administración

- Crear panel de superadmin con `adminService`.
- Métricas, aprobar/rechazar, cambiar rol/estado, eliminar cuenta.
- Validar `isAdmin` en el cliente solo para UI; el backend ya lo exige.

### Fase 6 — Endurecimiento

- Migrar tokens a cookies `httpOnly` (requiere cambios en backend).
- Bloqueo de refresh entre pestañas.
- Tests de integración de la capa de servicios.
- Limpieza de `DataContext` y datos legacy.

## 5. Decisiones pendientes

- ¿Cookies `httpOnly` o seguir con `localStorage` a corto plazo?
- ¿El catálogo público pinta `services`, `catalog_items` o ambos?
- ¿Moneda única o por negocio?
- ¿Qué hacer con los negocios existentes solo en `localStorage`?
- ¿La cuenta demo será real en Supabase o se elimina?
