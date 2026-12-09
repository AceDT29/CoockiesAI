import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BUSINESS_STATUS_LABELS } from '../constants/authStatus'
import { getFriendlyErrorMessage } from '../utils/authErrors'
import ThemeCustomizer from '../components/ThemeCustomizer'
import CustomizationTour from '../components/CustomizationTour'
import { useCustomizationTour } from '../hooks/useCustomizationTour'
import { normalizeTheme, DEFAULT_THEME } from '../constants/themeTemplates'
import { SocialIcon } from '../constants/socialIcons'
import {
  getCatalogItemPath,
  isLocalUrl,
  normalizeVenezuelanWhatsapp,
  toAbsoluteUrl,
} from '../utils/whatsapp'
import {
  Check,
  Clock3,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

// El generador de QR (y la librería `qrcode`) se carga bajo demanda.
const CatalogQrModal = lazy(() => import('../components/CatalogQrModal'))

const SOCIAL_OPTIONS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'github', label: 'GitHub' },
  { value: 'twitch', label: 'Twitch' },
  { value: 'discord', label: 'Discord' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'website', label: 'Sitio Web' },
]

const CATEGORIES = [
  'Repostería & Postres',
  'Cafetería & Gastronomía',
  'Moda & Accesorios',
  'Belleza & Cuidado Personal',
  'Servicios Creativos & Diseño',
  'Tecnología & Servicios',
  'Artesanías & Regalos',
  'Salud & Bienestar',
  'Otro Emprendimiento',
]

const inputClass =
  'w-full py-2.5 px-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark transition-all duration-300 outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)] text-sm'
const btnPrimary =
  'py-2.5 px-5 rounded-xl text-sm font-semibold transition-all duration-300 inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-md hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0'
const btnSecondary =
  'py-2.5 px-5 rounded-xl text-sm font-medium transition-all duration-300 inline-flex items-center gap-2 bg-cream text-text-dark border-[1.5px] border-border-custom hover:bg-cream/70 cursor-pointer'
const btnDanger =
  'py-2 px-3.5 rounded-xl text-xs font-semibold transition-all duration-300 inline-flex items-center gap-1.5 bg-red-100 text-red-600 hover:bg-red-200 cursor-pointer'
const sectionClass =
  'bg-card rounded-3xl shadow-[0_4px_20px_rgba(180,150,100,0.1)] border border-border-custom p-6 sm:p-7 mb-6'
const sectionTitleClass =
  'text-base sm:text-lg font-bold text-text-dark mb-5 pb-3 border-b border-border-custom flex items-center gap-2'
const labelClass = 'block text-xs font-semibold text-text-medium mb-1.5'
const fieldClass = 'mb-4'

function toEditableItem(item) {
  return {
    key: `db-${item.id}`,
    id: item.id,
    name: item.name || '',
    price: item.price ?? 0,
    details: item.details || item.description || '',
    photo: item.photo || '',
    photoFile: null,
  }
}

function createEmptyItem() {
  return {
    key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    id: null,
    name: '',
    price: '',
    details: '',
    photo: '',
    photoFile: null,
  }
}

function normalizeUrl(rawUrl) {
  const value = String(rawUrl || '').trim()
  if (!value) return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `https://${value}`
}

function readFilePreview(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (event) => resolve(event.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Resuelve el estado visible del slug combinando lo que se está escribiendo
 * con la última respuesta del backend. Así el efecto solo se encarga de la
 * petición de red y no necesita sincronizar estado en su cuerpo.
 */
function resolveSlugCheck(slug, currentSlug, remote) {
  const normalizedInput = String(slug || '').trim().toLowerCase()
  const current = String(currentSlug || '').toLowerCase()

  if (!normalizedInput || normalizedInput === current) {
    return { status: 'idle', message: '', normalized: currentSlug || '' }
  }

  if (!/^[a-z0-9_-]+$/.test(normalizedInput)) {
    return {
      status: 'invalid',
      message: 'Solo letras, números, guiones y guiones bajos.',
      normalized: '',
    }
  }

  if (remote?.key === normalizedInput) {
    return remote
  }

  return {
    status: 'checking',
    message: 'Verificando disponibilidad...',
    normalized: '',
  }
}

export default function AdminPage() {
  const navigate = useNavigate()
  const {
    user,
    business,
    accountStatus,
    initializing,
    logout,
    createBusiness,
    updateBusiness,
    uploadLogo,
    deleteLogo,
    addCatalogItem,
    updateCatalogItem,
    removeCatalogItem,
    uploadCatalogItemPhoto,
    refreshBusiness,
    checkSlugAvailability,
    migrateLegacyServices,
  } = useAuth()

  const [toast, setToast] = useState('')
  const [businessData, setBusinessData] = useState({
    name: '',
    slug: '',
    category: CATEGORIES[0],
    tagline: '',
    whatsapp: '',
    photo: '',
    logoFile: null,
    removeLogo: false,
    theme: DEFAULT_THEME,
    socialLinks: [],
  })
  const [items, setItems] = useState([])
  const [originalIds, setOriginalIds] = useState([])

  const [savingInfo, setSavingInfo] = useState(false)
  const [savingSocials, setSavingSocials] = useState(false)
  const [savingCatalog, setSavingCatalog] = useState(false)
  const [migratingCatalog, setMigratingCatalog] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)

  // Estado de comprobación del slug contra el backend.
  const [slugCheck, setSlugCheck] = useState({
    key: '',
    status: 'idle',
    message: '',
    normalized: '',
  })

  // Caso límite: la cuenta existe pero el tenant no se pudo provisionar.
  const [onboarding, setOnboarding] = useState({
    name: '',
    slug: '',
    whatsapp: '',
    category: CATEGORIES[0],
  })
  const [creatingBusiness, setCreatingBusiness] = useState(false)

  // Tutorial de personalización: se abre una vez, cuando el negocio ya cargó.
  const tour = useCustomizationTour({
    autoStart: Boolean(business),
    autoStartDelay: 900,
  })

  // Sin sesión no hay panel. Si aún no hay negocio, se ofrece crearlo.
  useEffect(() => {
    if (initializing) return
    if (!user) {
      navigate('/login', { replace: true })
    }
  }, [initializing, user, navigate])

  // Inicializa el formulario y el catálogo cuando se carga el negocio.
  // Se dispara por id para no pisar ediciones locales cuando el contexto
  // guarda una actualización (por ejemplo, al subir una foto).
  useEffect(() => {
    if (!business) return

    const businessTheme = normalizeTheme(business)

    // Hidratación única del formulario desde el negocio cargado.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBusinessData({
      name: business.name || '',
      slug: business.slug || '',
      category: business.category || CATEGORIES[0],
      tagline: business.tagline || '',
      whatsapp: business.whatsapp || '',
      photo: business.photo || '',
      logoFile: null,
      removeLogo: false,
      theme: businessTheme,
      socialLinks: (business.socialLinks || []).map((link) => ({ ...link })),
    })

    const catalogItems = business.catalogItems || []
    setItems(catalogItems.map(toEditableItem))
    setOriginalIds(catalogItems.map((item) => String(item.id)))
  }, [business?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pide al backend la disponibilidad del slug mientras se escribe
  // (debounce 450 ms). Los estados idle/invalid/checking se derivan en render.
  useEffect(() => {
    const slug = businessData.slug.trim().toLowerCase()
    const currentSlug = String(business?.slug || '').toLowerCase()

    if (
      !slug ||
      !business ||
      slug === currentSlug ||
      !/^[a-z0-9_-]+$/.test(slug)
    ) {
      return undefined
    }

    let cancelled = false

    const timer = setTimeout(async () => {
      try {
        const result = await checkSlugAvailability(slug)
        if (cancelled) return

        if (result.available) {
          setSlugCheck({
            key: slug,
            status: 'available',
            message: 'Enlace disponible.',
            normalized: result.normalizedSlug || slug,
          })
        } else {
          setSlugCheck({
            key: slug,
            status: 'taken',
            message:
              result.reason === 'SLUG_ALREADY_TAKEN'
                ? 'Ese enlace ya está en uso. Elige otro.'
                : 'Ese enlace no es válido. Prueba con otro.',
            normalized: '',
          })
        }
      } catch {
        if (cancelled) return
        setSlugCheck({
          key: slug,
          status: 'error',
          message: 'No se pudo verificar el enlace. Se validará al guardar.',
          normalized: slug,
        })
      }
    }, 450)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [businessData.slug, business, checkSlugAvailability])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // ── Información y branding ─────────────────────────────────────
  const handleSaveBusinessInfo = async () => {
    if (savingInfo) return

    const slug = businessData.slug.trim().toLowerCase()
    const slugState = resolveSlugCheck(
      businessData.slug,
      business?.slug,
      slugCheck
    )

    if (!businessData.name.trim()) {
      showToast('⚠️ El negocio necesita un nombre')
      return
    }
    if (slugState.status === 'taken' || slugState.status === 'invalid') {
      showToast(`⚠️ ${slugState.message}`)
      return
    }
    if (slugState.status === 'checking') {
      showToast('⏳ Espera a que termine la verificación del enlace')
      return
    }

    setSavingInfo(true)

    try {
      if (businessData.logoFile) {
        await uploadLogo(businessData.logoFile)
      } else if (businessData.removeLogo) {
        await deleteLogo()
      }

      const updated = await updateBusiness({
        name: businessData.name.trim(),
        slug: slugState.normalized || slug,
        category: businessData.category,
        tagline: businessData.tagline,
        whatsapp: businessData.whatsapp.trim(),
        theme: businessData.theme,
      })

      setBusinessData((prev) => ({
        ...prev,
        slug: updated?.slug || prev.slug,
        photo: updated?.photo || prev.photo,
        logoFile: null,
        removeLogo: false,
      }))
      showToast('✅ Información y colores actualizados')
    } catch (saveError) {
      showToast(`⚠️ ${getFriendlyErrorMessage(saveError)}`)
    } finally {
      setSavingInfo(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ El archivo debe ser una imagen')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ La imagen no debe superar los 5MB')
      return
    }

    try {
      const preview = await readFilePreview(file)
      setBusinessData((prev) => ({
        ...prev,
        photo: preview,
        logoFile: file,
        removeLogo: false,
      }))
    } catch {
      showToast('⚠️ No se pudo leer la imagen')
    }
  }

  const handleRemovePhoto = () => {
    setBusinessData((prev) => ({
      ...prev,
      photo: '',
      logoFile: null,
      removeLogo: true,
    }))
  }

  // ── Redes sociales ─────────────────────────────────────────────
  const handleAddSocialLink = () => {
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: [
        ...prev.socialLinks,
        {
          id: `new-${Date.now()}`,
          name: 'Instagram',
          url: '',
          icon: 'instagram',
        },
      ],
    }))
  }

  const handleSocialChange = (id, field, value) => {
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((link) => {
        if (link.id !== id) return link
        if (field === 'icon') {
          const option = SOCIAL_OPTIONS.find((opt) => opt.value === value)
          return { ...link, icon: value, name: option?.label || value }
        }
        return { ...link, [field]: value }
      }),
    }))
  }

  const handleRemoveSocialLink = (id) => {
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((link) => link.id !== id),
    }))
  }

  const handleSaveSocials = async () => {
    if (savingSocials) return

    const links = businessData.socialLinks
      .filter((link) => String(link.url || '').trim() !== '')
      .map((link) => ({
        icon: link.icon,
        name: String(link.name || link.icon).trim(),
        url: normalizeUrl(link.url),
      }))

    setSavingSocials(true)

    try {
      const saved = await updateBusiness({ socialLinks: links })
      setBusinessData((prev) => ({
        ...prev,
        socialLinks: (saved?.socialLinks || links).map((link) => ({ ...link })),
      }))
      showToast('✅ Enlaces y redes actualizados')
    } catch (saveError) {
      showToast(`⚠️ ${getFriendlyErrorMessage(saveError)}`)
    } finally {
      setSavingSocials(false)
    }
  }

  // ── Catálogo ───────────────────────────────────────────────────
  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem()])
  }

  const handleItemChange = (key, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value } : item
      )
    )
  }

  const handleItemPhotoUpload = async (key, e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ El archivo debe ser una imagen')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ La imagen no debe superar los 5MB')
      return
    }

    try {
      const preview = await readFilePreview(file)
      setItems((prev) =>
        prev.map((item) =>
          item.key === key
            ? { ...item, photo: preview, photoFile: file }
            : item
        )
      )
    } catch {
      showToast('⚠️ No se pudo leer la imagen')
    }
  }

  const handleRemoveItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }

  const handleCopyItemLink = async (item) => {
    if (!item.id) {
      showToast('⚠️ Guarda el producto antes de copiar su enlace')
      return
    }

    const path = getCatalogItemPath(business?.slug, item.id)
    if (!path) {
      showToast('⚠️ El negocio necesita un enlace público')
      return
    }

    const url = toAbsoluteUrl(path)

    try {
      await navigator.clipboard.writeText(url)
      showToast(
        isLocalUrl(url)
          ? '⚠️ Enlace copiado. Solo funciona en tu red local; configura VITE_PUBLIC_APP_URL para compartirlo fuera.'
          : '✅ Enlace público del producto copiado'
      )
    } catch {
      window.prompt('Copia el enlace público del producto:', url)
    }
  }

  const handleSaveCatalog = async () => {
    if (savingCatalog) return

    setSavingCatalog(true)

    try {
      const currentServerIds = new Set(
        items.filter((item) => item.id).map((item) => String(item.id))
      )
      const removedIds = originalIds.filter(
        (id) => !currentServerIds.has(String(id))
      )

      for (const id of removedIds) {
        await removeCatalogItem(id)
      }

      let sortOrder = 0
      for (const item of items) {
        const name = String(item.name || '').trim()
        if (!name) continue

        const payload = {
          name,
          type: 'service',
          price: Number(item.price) || 0,
          description: String(item.details || '').trim(),
          isActive: true,
          sortOrder,
        }

        if (item.id) {
          await updateCatalogItem(item.id, payload)
          if (item.photoFile) {
            await uploadCatalogItemPhoto(item.id, item.photoFile)
          }
        } else {
          const created = await addCatalogItem(payload)
          if (item.photoFile && created?.id) {
            await uploadCatalogItemPhoto(created.id, item.photoFile)
          }
        }

        sortOrder += 1
      }

      const refreshed = await refreshBusiness()
      const nextItems = refreshed?.catalogItems || []
      setItems(nextItems.map(toEditableItem))
      setOriginalIds(nextItems.map((item) => String(item.id)))
      showToast('✅ Catálogo actualizado')
    } catch (saveError) {
      showToast(`⚠️ ${getFriendlyErrorMessage(saveError)}`)
    } finally {
      setSavingCatalog(false)
    }
  }

  const handleMigrateCatalog = async () => {
    if (migratingCatalog) return

    setMigratingCatalog(true)

    try {
      const result = await migrateLegacyServices()
      const refreshed = await refreshBusiness()
      const nextItems = refreshed?.catalogItems || []
      setItems(nextItems.map(toEditableItem))
      setOriginalIds(nextItems.map((item) => String(item.id)))

      if (result.migrated > 0) {
        showToast(`✅ ${result.migrated} producto(s) migrado(s) al catálogo nuevo`)
      } else if (result.failed.length > 0) {
        showToast('⚠️ No se pudo migrar ningún producto')
      } else {
        showToast('ℹ️ No había productos pendientes por migrar')
      }
    } catch (migrationError) {
      showToast(`⚠️ ${getFriendlyErrorMessage(migrationError)}`)
    } finally {
      setMigratingCatalog(false)
    }
  }

  const handleCreateBusiness = async (e) => {
    e.preventDefault()
    if (creatingBusiness) return

    if (!onboarding.name.trim()) {
      showToast('⚠️ Escribe el nombre de tu negocio')
      return
    }

    setCreatingBusiness(true)

    try {
      await createBusiness({
        name: onboarding.name.trim(),
        slug: onboarding.slug.trim() || onboarding.name.trim(),
        whatsapp: onboarding.whatsapp.trim(),
        category: onboarding.category,
      })
      showToast('✅ Negocio creado')
    } catch (createError) {
      showToast(`⚠️ ${getFriendlyErrorMessage(createError)}`)
    } finally {
      setCreatingBusiness(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  if (initializing || !user) {
    return (
      <div className="flex-1 flex items-center justify-center p-10">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    )
  }

  if (!business) {
    return (
      <div className="flex-1 max-w-[560px] w-full mx-auto px-4 pt-8 pb-14">
        <div className={sectionClass}>
          <h1 className="text-xl font-bold text-text-dark flex items-center gap-2">
            <Store className="w-5 h-5 text-primary" />
            <span>Crea el perfil de tu negocio</span>
          </h1>
          <p className="text-xs text-text-light mt-1 mb-5">
            Tu cuenta está lista, pero aún no tiene un negocio asociado.
            Completa estos datos para empezar.
          </p>

          <form onSubmit={handleCreateBusiness} className="space-y-4">
            <div>
              <label className={labelClass}>Nombre del negocio</label>
              <input
                className={inputClass}
                value={onboarding.name}
                onChange={(e) =>
                  setOnboarding((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Ej: Galletas & Delicias"
              />
            </div>

            <div>
              <label className={labelClass}>Enlace (slug)</label>
              <input
                className={`${inputClass} font-mono`}
                value={onboarding.slug}
                onChange={(e) =>
                  setOnboarding((prev) => ({
                    ...prev,
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9_-]/g, '-'),
                  }))
                }
                placeholder="mi-negocio"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>WhatsApp</label>
                <input
                  className={inputClass}
                  value={onboarding.whatsapp}
                  onChange={(e) =>
                    setOnboarding((prev) => ({
                      ...prev,
                      whatsapp: e.target.value,
                    }))
                  }
                  onBlur={() =>
                    setOnboarding((prev) => ({
                      ...prev,
                      whatsapp: normalizeVenezuelanWhatsapp(prev.whatsapp),
                    }))
                  }
                  placeholder="0412 678 1458"
                />
              </div>
              <div>
                <label className={labelClass}>Categoría</label>
                <select
                  className={`${inputClass} cursor-pointer`}
                  value={onboarding.category}
                  onChange={(e) =>
                    setOnboarding((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className={btnPrimary}
                disabled={creatingBusiness}
              >
                {creatingBusiness ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{creatingBusiness ? 'Creando...' : 'Crear negocio'}</span>
              </button>
              <button type="button" className={btnSecondary} onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  const isPending = accountStatus === 'pending_approval'
  const publicUrl = `/${businessData.slug}`
  const slugStatus = resolveSlugCheck(
    businessData.slug,
    business.slug,
    slugCheck
  )

  const catalogNames = new Set(
    items
      .map((item) => String(item.name || '').trim().toLowerCase())
      .filter(Boolean)
  )
  const pendingLegacyCount = (business.services || []).filter((service) => {
    const name = String(service.name || '').trim().toLowerCase()
    return name !== '' && !catalogNames.has(name)
  }).length

  return (
    <div className="flex-1 max-w-[760px] w-full mx-auto px-4 pt-6 pb-14">
      {/* Barra superior de estado */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3 bg-card p-4 sm:p-5 rounded-3xl border border-border-custom shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl border border-border-custom bg-cream overflow-hidden flex items-center justify-center shrink-0">
            {businessData.photo ? (
              <img
                src={businessData.photo}
                alt={businessData.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Store className="w-6 h-6 text-primary" />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-text-dark flex items-center gap-2 flex-wrap">
              <span className="break-words">{businessData.name || 'Mi Negocio'}</span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  isPending
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-primary/10 text-primary-dark'
                }`}
              >
                {BUSINESS_STATUS_LABELS[accountStatus] || 'Admin'}
              </span>
            </h1>
            <p className="text-xs text-text-light flex items-center gap-1 min-w-0">
              <span className="shrink-0">Enlace:</span>
              <span className="font-mono text-primary-dark font-medium truncate">
                {publicUrl}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="py-2 px-3 rounded-xl text-xs font-semibold bg-primary/10 text-primary-dark border border-primary/20 hover:bg-primary/20 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Generar código QR del catálogo"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR</span>
          </button>
          <Link
            to={isPending ? '/pendiente' : publicUrl}
            className="py-2 px-3 rounded-xl text-xs font-semibold bg-cream text-text-dark border border-border-custom hover:bg-cream/70 flex items-center gap-1.5 transition-all"
          >
            {isPending ? (
              <Clock3 className="w-3.5 h-3.5" />
            ) : (
              <ExternalLink className="w-3.5 h-3.5" />
            )}
            <span>{isPending ? 'Ver estado' : 'Ver Perfil'}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="py-2 px-3 rounded-xl text-xs font-semibold bg-red-100 text-red-600 hover:bg-red-200 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>

      {isPending && (
        <div className="mb-6 p-4 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-xs sm:text-sm flex items-start gap-2.5">
          <Clock3 className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Tu negocio está pendiente de aprobación. Puedes configurar tu marca y
            catálogo ahora; cuando un administrador lo apruebe, se publicará
            automáticamente.
          </p>
        </div>
      )}

      {/* SECCIÓN 1: IDENTIDAD Y BRANDING */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <Store className="w-5 h-5 text-primary" />
          <span>Información de tu Negocio</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={fieldClass}>
            <label className={labelClass}>Nombre del Negocio</label>
            <input
              className={inputClass}
              value={businessData.name}
              onChange={(e) =>
                setBusinessData((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <div className={fieldClass}>
            <label className={labelClass}>Enlace personalizado (Slug)</label>
            <div className="flex items-center rounded-xl border-[1.5px] border-border-custom bg-cream overflow-hidden">
              <span className="bg-cream/80 px-2.5 py-2 text-xs text-text-light border-r border-border-custom font-mono">
                /
              </span>
              <input
                className="flex-1 py-2 px-2.5 bg-transparent text-text-dark text-sm outline-none font-mono"
                value={businessData.slug}
                onChange={(e) =>
                  setBusinessData((prev) => ({
                    ...prev,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                  }))
                }
              />
            </div>
            {slugStatus.status !== 'idle' && (
              <p
                className={`mt-1.5 text-xs font-medium flex items-center gap-1.5 ${
                  slugStatus.status === 'available'
                    ? 'text-green-600'
                    : slugStatus.status === 'checking'
                      ? 'text-text-light'
                      : slugStatus.status === 'error'
                        ? 'text-amber-600'
                        : 'text-red-600'
                }`}
              >
                {slugStatus.status === 'checking' && (
                  <Loader2 className="w-3 h-3 animate-spin" />
                )}
                {slugStatus.status === 'available' && <Check className="w-3 h-3" />}
                <span>{slugStatus.message}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={fieldClass}>
            <label className={labelClass}>Categoría</label>
            <select
              className={`${inputClass} cursor-pointer`}
              value={businessData.category}
              onChange={(e) =>
                setBusinessData((prev) => ({ ...prev, category: e.target.value }))
              }
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className={fieldClass}>
            <label className={labelClass}>
              WhatsApp para pedidos
            </label>
            <input
              className={inputClass}
              value={businessData.whatsapp}
              onChange={(e) =>
                setBusinessData((prev) => ({ ...prev, whatsapp: e.target.value }))
              }
              onBlur={() =>
                setBusinessData((prev) => ({
                  ...prev,
                  whatsapp: normalizeVenezuelanWhatsapp(prev.whatsapp),
                }))
              }
              placeholder="0412 678 1458"
            />
          </div>
        </div>

        <div className={fieldClass}>
          <label className={labelClass}>Eslogan o Breve Descripción</label>
          <textarea
            rows={2}
            className={`${inputClass} resize-none`}
            value={businessData.tagline}
            onChange={(e) =>
              setBusinessData((prev) => ({ ...prev, tagline: e.target.value }))
            }
          />
        </div>

        {/* Foto de perfil / Logo */}
        <div className={fieldClass}>
          <label className={labelClass}>Logo o Foto de Perfil</label>
          <div className="flex items-center gap-4 p-3 bg-cream rounded-2xl border border-border-custom">
            <div className="w-16 h-16 rounded-full border-2 border-primary-light bg-card shadow-sm overflow-hidden flex items-center justify-center shrink-0">
              {businessData.photo ? (
                <img
                  src={businessData.photo}
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-7 h-7 text-primary" />
              )}
            </div>
            <div>
              <label className="py-1.5 px-3 bg-primary text-white text-xs font-semibold rounded-lg cursor-pointer hover:bg-primary-dark transition-all inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{businessData.photo ? 'Cambiar Foto' : 'Subir Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
              {businessData.photo && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="ml-2 py-1.5 px-2.5 bg-red-100 text-red-600 text-xs font-medium rounded-lg hover:bg-red-200 transition-all inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Quitar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Personalizador de colores */}
        <div className="mt-5 pt-4 border-t border-border-custom">
          <div
            className="flex flex-wrap items-center justify-between gap-2 mb-2"
            data-tour="studio"
          >
            <label className="block text-xs font-semibold text-text-medium">
              <span className="inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-primary" />
                Paleta de Colores & Diseño (Navbar, Fondo y Tarjetas)
              </span>
            </label>
            <button
              type="button"
              onClick={tour.start}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold text-primary-dark transition-all hover:bg-primary/20 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tutorial</span>
            </button>
          </div>
          <ThemeCustomizer
            value={businessData.theme}
            onChange={(theme) => {
              setBusinessData((prev) => ({ ...prev, theme }))
            }}
            businessName={businessData.name}
            businessLogo={businessData.photo}
          />
        </div>

        <div className="mt-6 pt-3">
          <button
            className={btnPrimary}
            onClick={handleSaveBusinessInfo}
            data-tour="save"
            disabled={
              savingInfo ||
              slugStatus.status === 'checking' ||
              slugStatus.status === 'taken' ||
              slugStatus.status === 'invalid'
            }
          >
            {savingInfo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {savingInfo
                ? 'Guardando...'
                : slugStatus.status === 'checking'
                  ? 'Verificando enlace...'
                  : 'Guardar información y colores'}
            </span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 2: REDES SOCIALES */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <Link2 className="w-5 h-5 text-primary" />
          <span>Enlaces y Redes Sociales</span>
        </h2>

        {businessData.socialLinks.map((link) => (
          <div
            key={link.id}
            className="flex gap-2.5 items-end mb-3 p-3.5 bg-cream rounded-2xl flex-wrap max-sm:flex-col max-sm:items-stretch border border-border-custom/70"
          >
            <div className="w-10 h-10 rounded-xl bg-card border border-border-custom flex items-center justify-center shrink-0 p-1.5 self-center sm:self-end">
              <SocialIcon icon={link.icon} className="w-full h-full" alt={link.name} />
            </div>
            <div className="flex-1 min-w-[120px] max-sm:min-w-full">
              <label className={labelClass}>Plataforma</label>
              <select
                className={`${inputClass} cursor-pointer`}
                value={link.icon}
                onChange={(e) =>
                  handleSocialChange(link.id, 'icon', e.target.value)
                }
              >
                {SOCIAL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[120px] max-sm:min-w-full">
              <label className={labelClass}>Etiqueta</label>
              <input
                className={inputClass}
                value={link.name}
                onChange={(e) =>
                  handleSocialChange(link.id, 'name', e.target.value)
                }
              />
            </div>
            <div className="flex-1 min-w-[140px] max-sm:min-w-full">
              <label className={labelClass}>URL de destino</label>
              <input
                className={inputClass}
                value={link.url}
                onChange={(e) =>
                  handleSocialChange(link.id, 'url', e.target.value)
                }
                placeholder="https://..."
              />
            </div>
            <button
              className="p-2.5 bg-red-100 text-red-600 rounded-xl transition-all duration-300 hover:bg-red-200 cursor-pointer shrink-0 self-end"
              onClick={() => handleRemoveSocialLink(link.id)}
              title="Eliminar enlace"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        <div className="flex gap-2.5 flex-wrap mt-4">
          <button className={btnSecondary} onClick={handleAddSocialLink}>
            <Plus className="w-4 h-4" />
            <span>Agregar red</span>
          </button>
          <button className={btnPrimary} onClick={handleSaveSocials} disabled={savingSocials}>
            {savingSocials ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingSocials ? 'Guardando...' : 'Guardar redes'}</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 3: CATÁLOGO */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <ShoppingBag className="w-5 h-5 text-primary" />
          <span>Servicios y Catálogo Interactivo</span>
        </h2>

        {pendingLegacyCount > 0 && (
          <div className="mb-5 p-4 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
            <p className="flex-1 min-w-[220px]">
              Hay {pendingLegacyCount} producto(s) del catálogo anterior que aún
              no están en el catálogo nuevo. Migrarlos conserva nombre, precio y
              descripción.
            </p>
            <button
              type="button"
              className={btnSecondary}
              onClick={handleMigrateCatalog}
              disabled={migratingCatalog}
            >
              {migratingCatalog ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>{migratingCatalog ? 'Migrando...' : 'Migrar catálogo'}</span>
            </button>
          </div>
        )}

        {items.length === 0 && (
          <p className="text-xs text-text-light mb-4">
            Aún no tienes productos. Añade el primero para que aparezca en tu
            catálogo público.
          </p>
        )}

        {items.map((item, idx) => (
          <div
            key={item.key}
            className="p-4 sm:p-5 bg-cream rounded-2xl mb-4 border border-border-custom/80"
          >
            <div className="flex justify-between items-center mb-3 gap-2 flex-wrap">
              <span className="text-sm font-bold text-text-dark">
                Producto #{idx + 1}: {item.name || '(Sin título)'}
              </span>
              <div className="flex items-center gap-2">
                {item.id && (
                  <button
                    type="button"
                    className="py-2 px-3 rounded-xl text-xs font-semibold bg-primary/10 text-primary-dark hover:bg-primary/20 transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    onClick={() => handleCopyItemLink(item)}
                    title="Copiar enlace público del producto"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Copiar enlace</span>
                  </button>
                )}
                <button
                  className={btnDanger}
                  onClick={() => handleRemoveItem(item.key)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Nombre del producto/servicio</label>
                <input
                  className={inputClass}
                  value={item.name}
                  onChange={(e) =>
                    handleItemChange(item.key, 'name', e.target.value)
                  }
                  placeholder="Ej: Pack de 12 Cookies Chispas"
                />
              </div>

              <div>
                <label className={labelClass}>Precio (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={inputClass}
                  value={item.price}
                  onChange={(e) =>
                    handleItemChange(item.key, 'price', e.target.value)
                  }
                />
              </div>
            </div>

            <div className="mt-3">
              <label className={labelClass}>Descripción o detalles</label>
              <textarea
                rows={2}
                className={`${inputClass} resize-y min-h-[60px]`}
                value={item.details}
                onChange={(e) =>
                  handleItemChange(item.key, 'details', e.target.value)
                }
                placeholder="Detalla lo que incluye este producto o servicio..."
              />
            </div>

            <div className="mt-3">
              <label className={labelClass}>Foto del producto</label>
              <input
                type="file"
                accept="image/*"
                className={inputClass}
                onChange={(e) => handleItemPhotoUpload(item.key, e)}
              />
              {item.photo && (
                <img
                  src={item.photo}
                  alt="Preview"
                  className="w-full max-h-[140px] object-cover rounded-xl mt-2 border border-border-custom"
                />
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 flex-wrap mt-4">
          <button className={btnSecondary} onClick={handleAddItem}>
            <Plus className="w-4 h-4" />
            <span>Agregar producto</span>
          </button>
          <button className={btnPrimary} onClick={handleSaveCatalog} disabled={savingCatalog}>
            {savingCatalog ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingCatalog ? 'Guardando...' : 'Guardar catálogo'}</span>
          </button>
        </div>
      </div>

      {showQrModal && (
        <Suspense fallback={null}>
          <CatalogQrModal
            onClose={() => setShowQrModal(false)}
            business={business || businessData}
            accountStatus={accountStatus}
          />
        </Suspense>
      )}

      {/* Toast de confirmación flotante */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-[1000] animate-slide-up rounded-2xl bg-whatsapp py-3 px-5 text-center text-sm font-semibold text-white shadow-xl sm:left-auto sm:right-6 sm:max-w-sm sm:text-left"
        >
          {toast}
        </div>
      )}

      {tour.open && (
        <CustomizationTour open={tour.open} onClose={tour.close} />
      )}
    </div>
  )
}
