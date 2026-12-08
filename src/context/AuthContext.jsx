import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { THEME_TEMPLATES, normalizeTheme } from '../constants/themeTemplates'
import { BUSINESS_STATUS_LABELS, TIER_LABELS } from '../constants/authStatus'
import { getAuthErrorMessage } from '../utils/authErrors'
import { normalizeVenezuelanWhatsapp } from '../utils/whatsapp'
import { authService } from '../services/authService'
import { businessService } from '../services/businessService'
import { publicService } from '../services/publicService'
import {
  SESSION_CHANGE_EVENT,
  SESSION_EXPIRED_EVENT,
  tokenStore,
} from '../services/tokenStore'
import demoLogo from '../assets/logo-circle.png'

const AuthContext = createContext()

const DEMO_BUSINESS = {
  id: 'biz_demo_public',
  name: 'AceDT',
  slug: 'demo',
  whatsapp: '584121234567',
  category: 'Diseño & Multimedia',
  tagline: 'Diseño gráfico, branding y creación de contenido digital',
  photo: demoLogo,
  theme: THEME_TEMPLATES[0],
  gradient: THEME_TEMPLATES[0].navbar,
  gradientPreset: THEME_TEMPLATES[0].id,
  socialLinks: [
    { id: 1, name: 'Instagram', url: 'https://instagram.com/', icon: 'instagram' },
    { id: 2, name: 'TikTok', url: 'https://tiktok.com/', icon: 'tiktok' },
    { id: 3, name: 'Facebook', url: 'https://facebook.com/', icon: 'facebook' },
  ],
  services: [
    {
      id: 1,
      name: 'Diseño de Logo',
      photo: '',
      price: 25,
      details:
        'Diseño profesional de logotipo para tu marca o negocio. Incluye 3 propuestas y 2 revisiones.',
    },
    {
      id: 2,
      name: 'Edición de Video',
      photo: '',
      price: 40,
      details:
        'Edición profesional de video para redes sociales. Hasta 60 segundos con efectos y música.',
    },
  ],
  catalogItems: [],
  media: [],
  status: 'active',
  isActive: true,
  isDemo: true,
}

function mergeBusinessState(previous, updated) {
  if (!updated) return previous
  return {
    ...previous,
    ...updated,
    theme: normalizeTheme(updated),
    gradient: updated.gradient || updated.theme?.navbar,
    gradientPreset:
      updated.gradientPreset || updated.theme?.preset || updated.theme?.id,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [business, setBusiness] = useState(null)
  const [initializing, setInitializing] = useState(true)
  const [authError, setAuthError] = useState(null)
  const [sessionExpired, setSessionExpired] = useState(false)

  const hydratedRef = useRef(false)

  const clearAuthError = useCallback(() => setAuthError(null), [])

  const clearSessionState = useCallback(() => {
    setUser(null)
    setBusiness(null)
  }, [])

  const loadBusiness = useCallback(async (sessionUser) => {
    if (!sessionUser?.businessId) return null

    try {
      return await businessService.getMyBusiness()
    } catch (error) {
      // 403: suspendido/vencido. 404: aún sin tenant. En ambos casos la
      // identidad sigue siendo válida y la vista de estado se encarga.
      if (![403, 404].includes(error?.status)) throw error
      return null
    }
  }, [])

  const hydrateSession = useCallback(async () => {
    if (!tokenStore.hasSession()) {
      clearSessionState()
      setInitializing(false)
      return null
    }

    try {
      const { user: sessionUser } = await authService.me()
      setUser(sessionUser)

      let fullBusiness = null
      try {
        fullBusiness = await loadBusiness(sessionUser)
      } catch (businessError) {
        // La identidad es válida aunque el perfil no cargue ahora mismo
        // (red, 5xx). No cerramos la sesión por esto.
        console.warn(
          '[AuthContext] No se pudo cargar el negocio durante la hidratación:',
          businessError
        )
      }

      setBusiness(fullBusiness)
      return { user: sessionUser, business: fullBusiness }
    } catch (error) {
      const status = error?.status
      // Solo cerramos la sesión si el servidor rechazó el token. Un fallo de
      // red no debe expulsar al usuario de una sesión válida.
      if (status === 401 || status === 403) {
        clearSessionState()
        tokenStore.clear()
      }
      setAuthError(getAuthErrorMessage(error))
      return null
    } finally {
      setInitializing(false)
    }
  }, [clearSessionState, loadBusiness])

  // Restaurar sesión una sola vez al montar la app.
  useEffect(() => {
    if (hydratedRef.current) return
    hydratedRef.current = true
    hydrateSession()
  }, [hydrateSession])

  // Sincronizar cierres de sesión entre pestañas y expiraciones del refresh.
  useEffect(() => {
    const handleSessionChange = (event) => {
      if (!event.detail) clearSessionState()
    }

    const handleSessionExpired = () => {
      clearSessionState()
      setSessionExpired(true)
      setAuthError('Tu sesión expiró. Inicia sesión de nuevo.')
    }

    window.addEventListener(SESSION_CHANGE_EVENT, handleSessionChange)
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)

    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, handleSessionChange)
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
    }
  }, [clearSessionState])

  const applyBusinessUpdate = useCallback((updated) => {
    if (!updated) return null
    const merged = mergeBusinessState(updated, updated)
    setBusiness(merged)
    return merged
  }, [])

  const login = useCallback(
    async (email, password, { rememberMe = false } = {}) => {
      setAuthError(null)
      setSessionExpired(false)

      try {
        const { session } = await authService.login({
          email,
          password,
          rememberMe,
        })

        setUser(session.user)

        let fullBusiness = null
        try {
          fullBusiness = await loadBusiness(session.user)
        } catch (businessError) {
          console.warn(
            '[AuthContext] No se pudo cargar el negocio después del login:',
            businessError
          )
        }

        setBusiness(fullBusiness)

        return {
          success: true,
          user: session.user,
          business: fullBusiness,
          status: session.user.status,
        }
      } catch (error) {
        const message = getAuthErrorMessage(error)
        setAuthError(message)
        return { success: false, error: message }
      }
    },
    [loadBusiness]
  )

  const createBusiness = useCallback(async (input = {}) => {
    const created = await businessService.createBusiness(input)
    setBusiness(created)
    setUser((prev) =>
      prev
        ? {
            ...prev,
            businessId: created?.id ?? prev.businessId,
            slug: created?.slug ?? prev.slug,
            status: created?.status ?? prev.status,
            needsOnboarding: false,
          }
        : prev
    )
    return created
  }, [])

  const registerBusiness = useCallback(
    async (formData = {}) => {
      setAuthError(null)
      setSessionExpired(false)

      try {
        const { session } = await authService.register({
          email: formData.email,
          password: formData.password,
          displayName: formData.name || formData.displayName,
          businessName: formData.name || formData.businessName,
          slug: formData.slug || formData.name,
          location: formData.location,
          rememberMe: formData.rememberMe,
        })
        setUser(session.user)

        let fullBusiness = null

        try {
          const profilePayload = {}
          for (const key of ['name', 'whatsapp', 'category', 'tagline']) {
            const value = formData[key]
            if (value !== undefined && value !== null && value !== '') {
              profilePayload[key] = value
            }
          }
          if (profilePayload.whatsapp) {
            profilePayload.whatsapp = normalizeVenezuelanWhatsapp(
              profilePayload.whatsapp
            )
          }
          if (formData.theme) profilePayload.theme = formData.theme

          fullBusiness = session.user.businessId
            ? await businessService.updateMyBusiness(profilePayload)
            : await businessService.createBusiness({
                ...profilePayload,
                name: formData.name,
                slug: formData.slug || formData.name,
              })

          if (formData.logoFile) {
            await businessService.uploadLogo(formData.logoFile)
            fullBusiness = await businessService.getMyBusiness()
          }
        } catch (profileError) {
          // La cuenta ya existe; si falla el perfil se puede completar luego
          // desde el panel. No bloqueamos el registro por esto.
          console.warn(
            '[AuthContext] No se pudo completar el perfil del negocio:',
            profileError
          )
          fullBusiness = await businessService
            .getMyBusiness()
            .catch(() => null)
        }

        setBusiness(fullBusiness)

        return {
          success: true,
          user: session.user,
          business: fullBusiness,
          status: session.user.status,
        }
      } catch (error) {
        const message = getAuthErrorMessage(error)
        setAuthError(message)
        return { success: false, error: message }
      }
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      clearSessionState()
      setAuthError(null)
      setSessionExpired(false)
    }
  }, [clearSessionState])

  const logoutAll = useCallback(async () => {
    try {
      await authService.logoutAll()
    } finally {
      clearSessionState()
      setAuthError(null)
      setSessionExpired(false)
    }
  }, [clearSessionState])

  const refreshSession = useCallback(async () => {
    const result = await hydrateSession()
    return result
  }, [hydrateSession])

  const refreshBusiness = useCallback(async () => {
    if (!user) return null

    try {
      const fullBusiness = await businessService.getMyBusiness()
      setBusiness(fullBusiness)
      return fullBusiness
    } catch (error) {
      if ([403, 404].includes(error?.status)) {
        setBusiness(null)
        return null
      }
      throw error
    }
  }, [user])

  const updateBusiness = useCallback(
    async (idOrUpdates, maybeUpdates) => {
      const updates =
        maybeUpdates !== undefined ? maybeUpdates : idOrUpdates

      if (!updates || typeof updates !== 'object' || !business) {
        return business
      }

      const {
        socialLinks,
        services,
        catalogItems,
        photo,
        ...rest
      } = updates

      // Nunca enviamos data URLs al backend: el logo se sube como binario.
      if (
        typeof photo === 'string' &&
        photo.trim() !== '' &&
        !photo.startsWith('data:')
      ) {
        rest.photo = photo
      }

      // Aunque el panel de administración permita editar el número, se
      // guarda siempre en formato internacional para que los enlaces de
      // WhatsApp funcionen.
      if (typeof rest.whatsapp === 'string' && rest.whatsapp.trim()) {
        rest.whatsapp = normalizeVenezuelanWhatsapp(rest.whatsapp)
      }

      let updated = null

      if (Object.keys(rest).length > 0) {
        updated = await businessService.updateMyBusiness(rest)
      }

      if (Array.isArray(socialLinks)) {
        const saved = await businessService.replaceSocialLinks(socialLinks)
        updated = { ...(updated || business), socialLinks: saved }
      }

      if (Array.isArray(services)) {
        const saved = await businessService.replaceServices(services)
        updated = {
          ...(updated || business),
          services: saved,
          servicesCount: saved.length,
        }
      }

      if (Array.isArray(catalogItems)) {
        const saved = await businessService.replaceCatalogItems(catalogItems)
        updated = {
          ...(updated || business),
          catalogItems: saved,
          catalogItemsCount: saved.length,
        }
      }

      if (!updated) updated = await businessService.getMyBusiness()

      setBusiness(updated)
      setUser((prev) =>
        prev
          ? {
              ...prev,
              slug: updated?.slug ?? prev.slug,
              status: updated?.status ?? prev.status,
              businessId: updated?.id ?? prev.businessId,
            }
          : prev
      )

      return updated
    },
    [business]
  )

  const updateTheme = useCallback(
    async (theme) => {
      const updated = await businessService.updateTheme(theme)
      return applyBusinessUpdate(updated)
    },
    [applyBusinessUpdate]
  )

  const addSocialLink = useCallback(
    async (idOrLink, maybeLink) => {
      const link = maybeLink !== undefined ? maybeLink : idOrLink
      if (!business) return null

      const saved = await businessService.replaceSocialLinks([
        ...(business.socialLinks || []),
        link,
      ])
      const updated = { ...business, socialLinks: saved }
      setBusiness(updated)
      return saved
    },
    [business]
  )

  const removeSocialLink = useCallback(
    async (idOrLinkId, maybeLinkId) => {
      const linkId = maybeLinkId !== undefined ? maybeLinkId : idOrLinkId
      if (!business) return null

      const saved = await businessService.replaceSocialLinks(
        (business.socialLinks || []).filter(
          (link) => String(link.id) !== String(linkId)
        )
      )
      const updated = { ...business, socialLinks: saved }
      setBusiness(updated)
      return saved
    },
    [business]
  )

  const addService = useCallback(
    async (idOrService, maybeService) => {
      const service = maybeService !== undefined ? maybeService : idOrService
      const created = await businessService.createService(service)
      setBusiness((prev) =>
        prev
          ? {
              ...prev,
              services: [...(prev.services || []), created],
              servicesCount: (prev.servicesCount ?? prev.services?.length ?? 0) + 1,
            }
          : prev
      )
      return created
    },
    []
  )

  const updateService = useCallback(async (serviceId, input) => {
    const updatedService = await businessService.updateService(serviceId, input)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            services: (prev.services || []).map((service) =>
              String(service.id) === String(serviceId) ? updatedService : service
            ),
          }
        : prev
    )
    return updatedService
  }, [])

  const removeService = useCallback(async (idOrServiceId, maybeServiceId) => {
    const serviceId =
      maybeServiceId !== undefined ? maybeServiceId : idOrServiceId
    await businessService.deleteService(serviceId)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            services: (prev.services || []).filter(
              (service) => String(service.id) !== String(serviceId)
            ),
            servicesCount: Math.max(
              0,
              (prev.servicesCount ?? prev.services?.length ?? 0) - 1
            ),
          }
        : prev
    )
  }, [])

  /**
   * Migra los servicios del modelo legacy (`services`) al catálogo nuevo
   * (`catalog_items`). Es idempotente por nombre: los servicios que ya existen
   * en el catálogo no se duplican. No borra los servicios originales, de modo
   * que la operación se puede repetir sin perder datos.
   */
  const migrateLegacyServices = useCallback(async () => {
    if (!business) return { migrated: 0, failed: [] }

    const legacy = Array.isArray(business.services) ? business.services : []
    if (legacy.length === 0) return { migrated: 0, failed: [] }

    const existingNames = new Set(
      (business.catalogItems || []).map((item) =>
        String(item.name || '').trim().toLowerCase()
      )
    )

    const pending = legacy.filter((service) => {
      const name = String(service.name || '').trim().toLowerCase()
      return name !== '' && !existingNames.has(name)
    })

    const failed = []
    let migrated = 0

    for (const [index, service] of pending.entries()) {
      try {
        const created = await businessService.createCatalogItem({
          name: service.name,
          type: 'service',
          price: service.price,
          description: service.details || '',
          isActive: service.isActive !== false,
          sortOrder: service.sortOrder ?? index,
        })

        if (created?.id && service.photo) {
          try {
            await businessService.uploadMediaFromUrl(service.photo, {
              ownerType: 'catalog_item',
              ownerId: created.id,
              kind: 'catalog_photo',
              altText: service.name,
            })
          } catch (photoError) {
            console.warn(
              '[AuthContext] El ítem se migró sin foto (no se pudo descargar):',
              photoError
            )
          }
        }

        migrated += 1
      } catch (error) {
        failed.push({ service, error })
      }
    }

    if (migrated > 0) {
      const updated = await businessService.getMyBusiness()
      setBusiness(updated)
    }

    return { migrated, failed }
  }, [business])

  const addCatalogItem = useCallback(
    async (item) => {
      // Si el negocio aún vive en el modelo legacy, migramos antes de crear
      // para que la vista pública no oculte los servicios antiguos.
      if (
        business &&
        (business.catalogItems || []).length === 0 &&
        (business.services || []).length > 0
      ) {
        try {
          await migrateLegacyServices()
        } catch (migrationError) {
          console.warn(
            '[AuthContext] No se pudo migrar el catálogo legacy antes del alta:',
            migrationError
          )
        }
      }

      const created = await businessService.createCatalogItem(item)
      setBusiness((prev) =>
        prev
          ? {
              ...prev,
              catalogItems: [...(prev.catalogItems || []), created],
              catalogItemsCount:
                (prev.catalogItemsCount ?? prev.catalogItems?.length ?? 0) + 1,
            }
          : prev
      )
      return created
    },
    [business, migrateLegacyServices]
  )

  const updateCatalogItem = useCallback(async (itemId, input) => {
    const updatedItem = await businessService.updateCatalogItem(itemId, input)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            catalogItems: (prev.catalogItems || []).map((item) => {
              if (String(item.id) !== String(itemId)) return item

              // El PATCH devuelve solo los campos editables del ítem. La foto
              // y su galería se gestionan por el endpoint de media, así que
              // conservamos las que ya tenía para no perderlas al editar.
              const nextMedia =
                Array.isArray(updatedItem.media) && updatedItem.media.length > 0
                  ? updatedItem.media
                  : item.media

              return {
                ...item,
                ...updatedItem,
                media: nextMedia,
                photo: updatedItem.photo || item.photo,
              }
            }),
          }
        : prev
    )
    return updatedItem
  }, [])

  const removeCatalogItem = useCallback(async (itemId) => {
    await businessService.deleteCatalogItem(itemId)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            catalogItems: (prev.catalogItems || []).filter(
              (item) => String(item.id) !== String(itemId)
            ),
            catalogItemsCount: Math.max(
              0,
              (prev.catalogItemsCount ?? prev.catalogItems?.length ?? 0) - 1
            ),
          }
        : prev
    )
  }, [])

  const uploadLogo = useCallback(async (file) => {
    const { business: updated } = await businessService.uploadLogo(file)
    const merged = applyBusinessUpdate(updated)
    return merged
  }, [applyBusinessUpdate])

  const deleteLogo = useCallback(async () => {
    const updated = await businessService.deleteLogo()
    return applyBusinessUpdate(updated)
  }, [applyBusinessUpdate])

  const uploadServicePhoto = useCallback(async (serviceId, file) => {
    const { service } = await businessService.uploadServicePhoto(serviceId, file)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            services: (prev.services || []).map((item) =>
              String(item.id) === String(serviceId) ? service : item
            ),
          }
        : prev
    )
    return service
  }, [])

  const deleteServicePhoto = useCallback(async (serviceId) => {
    const service = await businessService.deleteServicePhoto(serviceId)
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            services: (prev.services || []).map((item) =>
              String(item.id) === String(serviceId) ? service : item
            ),
          }
        : prev
    )
    return service
  }, [])

  /**
   * Sube la foto de un ítem del catálogo nuevo. La imagen se guarda como
   * media_asset (owner_type = catalog_item) y luego refrescamos el negocio
   * para que el ítem reciba su `photo`.
   */
  const uploadCatalogItemPhoto = useCallback(async (itemId, file) => {
    const asset = await businessService.uploadMedia(file, {
      ownerType: 'catalog_item',
      ownerId: itemId,
      kind: 'catalog_photo',
    })
    const updated = await businessService.getMyBusiness()
    setBusiness(updated)
    return asset
  }, [])

  const deleteMediaAsset = useCallback(async (assetId) => {
    await businessService.deleteMedia(assetId)
    const updated = await businessService.getMyBusiness()
    setBusiness(updated)
    return updated
  }, [])

  const getBusinessBySlug = useCallback(
    async (slug) => {
      if (!slug) return null
      if (business?.slug === slug) return business
      return publicService.getBusinessBySlug(slug)
    },
    [business]
  )

  const checkSlugAvailability = useCallback(
    (slug) => businessService.checkSlugAvailability(slug),
    []
  )

  const currentUser = useMemo(() => {
    if (!business) return null

    return {
      ...business,
      uid: user?.uid ?? business.userId ?? null,
      email: user?.email ?? null,
      role: user?.role ?? 'operator',
      isAdmin: Boolean(user?.isAdmin),
      accountStatus: user?.status ?? business.status,
    }
  }, [business, user])

  const accountStatus = user?.status || business?.status || null
  const tier = user?.tier || business?.tier || null
  const tierExpiresAt = user?.tierExpiresAt || business?.tierExpiresAt || null
  const tierDaysRemaining =
    user?.tierDaysRemaining ?? business?.tierDaysRemaining ?? null
  const catalogLimit =
    user?.catalogLimit ?? business?.catalogLimit ?? null
  const isAuthenticated = Boolean(user)
  const isPendingApproval = accountStatus === 'pending_approval'
  const isBlocked = accountStatus === 'suspended'
  const needsOnboarding = Boolean(user && !business)

  const value = {
    // Identidad y tenant
    user,
    business,
    currentUser,
    accountStatus,
    statusLabel: accountStatus ? BUSINESS_STATUS_LABELS[accountStatus] : null,
    tier,
    tierLabel: tier ? TIER_LABELS[tier] || tier : null,
    tierExpiresAt,
    tierDaysRemaining,
    catalogLimit,
    isEnterprise: tier === 'enterprise',
    isAuthenticated,
    isPendingApproval,
    isBlocked,
    needsOnboarding,
    initializing,
    loading: initializing,

    // Errores
    authError,
    sessionExpired,
    clearAuthError,

    // Sesión
    login,
    registerBusiness,
    createBusiness,
    logout,
    logoutAll,
    refreshSession,
    refreshBusiness,

    // Negocio
    updateBusiness,
    updateTheme,
    addSocialLink,
    removeSocialLink,
    addService,
    updateService,
    removeService,
    migrateLegacyServices,
    addCatalogItem,
    updateCatalogItem,
    removeCatalogItem,
    uploadLogo,
    deleteLogo,
    uploadServicePhoto,
    deleteServicePhoto,
    uploadCatalogItemPhoto,
    deleteMediaAsset,

    // Utilidades
    getBusinessBySlug,
    checkSlugAvailability,
    demoBusiness: DEMO_BUSINESS,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// El hook se exporta junto al provider para mantener la API pública del contexto.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}
