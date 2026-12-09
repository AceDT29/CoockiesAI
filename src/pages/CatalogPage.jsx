import { lazy, Suspense, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFriendlyErrorMessage } from '../utils/authErrors'
import { useBusinessView } from '../hooks/useBusinessView'
import { getBusinessItems } from '../services/adapters'
import { getCatalogItemPath, toAbsoluteUrl } from '../utils/whatsapp'
import { shareOrCopy } from '../utils/share'
import { normalizeTheme } from '../constants/themeTemplates'
import {
  CATALOG_LAYOUTS,
  getCatalogLayout,
  readCatalogLayoutPreference,
  saveCatalogLayoutPreference,
} from '../constants/catalogLayouts'
import {
  getCornerStyle,
  getCornerStyleVars,
} from '../constants/cornerStyles'
import CatalogLayoutSwitcher from '../components/CatalogLayoutSwitcher'
import CatalogItemCard from '../components/CatalogItemCard'
import CatalogItemDetail from '../components/CatalogItemDetail'
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Loader2,
  PackagePlus,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Share2,
  ShoppingBag,
  Upload,
  X,
} from 'lucide-react'

// El generador de QR (y la librería `qrcode`) se carga bajo demanda.
const CatalogQrModal = lazy(() => import('../components/CatalogQrModal'))

const EMPTY_PRODUCT = {
  name: '',
  price: '',
  details: '',
  type: 'service',
  photo: '',
  photoFile: null,
}

const LAYOUT_GRID_CLASS = {
  gallery:
    'grid grid-flow-dense grid-cols-1 gap-4 auto-rows-[110px] sm:grid-cols-2 sm:gap-5 sm:auto-rows-[150px] lg:grid-cols-3',
  list: 'flex flex-col gap-4 sm:gap-5',
  mosaic: 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4',
}

export default function CatalogPage() {
  const navigate = useNavigate()
  const { tenantSlug, itemId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  const {
    accountStatus,
    removeService,
    updateService,
    addCatalogItem,
    updateCatalogItem,
    removeCatalogItem,
    uploadServicePhoto,
    uploadCatalogItemPhoto,
    deleteMediaAsset,
  } = useAuth()

  const { targetBusiness, isOwner, loading, notFound, error } =
    useBusinessView(tenantSlug)

  const theme = normalizeTheme(targetBusiness)
  const { model, items } = getBusinessItems(targetBusiness)
  const usesLegacyServices = model === 'services'

  // Estilo de bordes elegido por el negocio (recto o redondeado).
  const cornerStyle = getCornerStyle(theme)
  const cornerStyleVars = getCornerStyleVars(cornerStyle)
  const catalogCornerClass = `catalog-corners-${cornerStyle}`

  // Estilo por defecto del negocio + preferencia local del visitante.
  const businessCatalogLayout = getCatalogLayout(theme)
  const [layoutChoice, setLayoutChoice] = useState(() => {
    const saved = readCatalogLayoutPreference(tenantSlug)
    return saved ? { slug: tenantSlug, layout: saved } : null
  })
  const activeLayout =
    layoutChoice && layoutChoice.slug === tenantSlug
      ? layoutChoice.layout
      : businessCatalogLayout
  const activeLayoutMeta =
    CATALOG_LAYOUTS.find((layout) => layout.id === activeLayout) ||
    CATALOG_LAYOUTS[0]
  const layoutTransitionRef = useRef(null)

  const businessName = targetBusiness?.name || 'Catálogo'
  const whatsapp = targetBusiness?.whatsapp || ''
  const backUrl = tenantSlug
    ? `/${tenantSlug}`
    : targetBusiness?.slug
      ? `/${targetBusiness.slug}`
      : '/feed'

  const catalogSlug = tenantSlug || targetBusiness?.slug || ''
  const catalogUrl = catalogSlug ? `/${catalogSlug}/catalogo` : '/catalogo'
  // Busca en el modelo visible y, como respaldo, en los servicios legacy que
  // siguen existiendo tras la migración. Así los enlaces antiguos no mueren.
  const legacyItems = Array.isArray(targetBusiness?.services)
    ? targetBusiness.services
    : []
  const selectedItem = itemId
    ? items.find((item) => String(item.id) === String(itemId)) ||
      legacyItems.find((item) => String(item.id) === String(itemId))
    : null

  // Modal para añadir o editar un producto del catálogo
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [toast, setToast] = useState('')
  const [saving, setSaving] = useState(false)
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT)
  const [showQrModal, setShowQrModal] = useState(false)

  // `?add=true` abre el modal sin necesidad de un efecto de sincronización.
  const shouldAutoOpenAdd = searchParams.get('add') === 'true' && isOwner
  const isProductModalOpen =
    showAddModal || shouldAutoOpenAdd || Boolean(editingItem)

  const showNotification = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const handleShareCatalog = async () => {
    const url = toAbsoluteUrl(catalogUrl)
    if (!url) {
      showNotification('⚠️ Este catálogo aún no tiene un enlace público')
      return
    }

    const result = await shareOrCopy({
      title: `${businessName} · Catálogo`,
      text: `Mira el catálogo de ${businessName}`,
      url,
    })

    if (result === 'copied') {
      showNotification('✅ Enlace copiado al portapapeles')
    } else if (result === 'prompted') {
      showNotification('Enlace listo para copiar')
    }
  }

  const handleLayoutChange = (nextLayout) => {
    if (nextLayout === activeLayout) return

    const commitLayout = () => {
      flushSync(() => {
        setLayoutChoice({ slug: tenantSlug, layout: nextLayout })
      })
      saveCatalogLayoutPreference(tenantSlug, nextLayout)
    }

    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const canViewTransition =
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !reduceMotion &&
      !layoutTransitionRef.current

    if (!canViewTransition) {
      commitLayout()
      return
    }

    document.documentElement.classList.add('catalog-layout-transitioning')

    try {
      const transition = document.startViewTransition(commitLayout)
      layoutTransitionRef.current = transition
      transition.finished.finally(() => {
        document.documentElement.classList.remove(
          'catalog-layout-transitioning',
        )
        layoutTransitionRef.current = null
      })
    } catch {
      document.documentElement.classList.remove('catalog-layout-transitioning')
      commitLayout()
    }
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    setEditingItem(null)
    setProductForm(EMPTY_PRODUCT)

    if (searchParams.get('add')) {
      searchParams.delete('add')
      setSearchParams(searchParams, { replace: true })
    }
  }

  const handleOpenCreate = () => {
    setEditingItem(null)
    setProductForm(EMPTY_PRODUCT)
    setShowAddModal(true)
  }

  const handleEditProduct = (item) => {
    setEditingItem(item)
    setProductForm({
      name: item.name || '',
      price: String(item.price ?? ''),
      details: item.details || item.description || '',
      type: item.type === 'product' ? 'product' : 'service',
      photo: item.photo || '',
      photoFile: null,
    })
  }

  const handleDiscardPhotoChange = () => {
    setProductForm((prev) => ({
      ...prev,
      photo: editingItem?.photo || '',
      photoFile: null,
    }))
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showNotification('⚠️ El archivo debe ser una imagen')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotification('⚠️ La imagen no debe superar los 5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => {
      setProductForm((prev) => ({
        ...prev,
        photo: ev.target.result,
        photoFile: file,
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault()
    const name = productForm.name.trim()
    if (!name || saving) return

    setSaving(true)

    try {
      const price = parseFloat(productForm.price) || 0
      const details = productForm.details.trim()

      if (editingItem) {
        if (usesLegacyServices) {
          // Los servicios legacy no tienen `type` ni media_assets: se
          // actualizan por su endpoint propio y la foto se reemplaza sola.
          await updateService(editingItem.id, {
            name,
            price,
            details,
            isActive: editingItem.isActive !== false,
          })

          if (productForm.photoFile) {
            await uploadServicePhoto(editingItem.id, productForm.photoFile)
          }
        } else {
          await updateCatalogItem(editingItem.id, {
            name,
            price,
            details,
            type: productForm.type,
            isActive: editingItem.isActive !== false,
            sortOrder: editingItem.sortOrder ?? 0,
          })

          if (productForm.photoFile) {
            await uploadCatalogItemPhoto(editingItem.id, productForm.photoFile)

            // El backend ordena las fotos por antigüedad y no reemplaza la
            // anterior al subir una nueva. Borramos los assets viejos para
            // que la foto recién subida sea la que se muestre.
            const previousMedia = Array.isArray(editingItem.media)
              ? editingItem.media
              : []
            for (const asset of previousMedia) {
              if (!asset?.id) continue
              try {
                await deleteMediaAsset(asset.id)
              } catch (mediaError) {
                console.warn(
                  '[CatalogPage] No se pudo borrar la foto anterior:',
                  mediaError,
                )
              }
            }
          }
        }

        handleCloseModal()
        showNotification('✅ Producto actualizado en tu catálogo')
      } else {
        // El catálogo nuevo es la fuente de verdad. Si el negocio venía del
        // modelo legacy, `addCatalogItem` migra sus servicios antes de crear.
        const created = await addCatalogItem({
          name,
          price,
          details,
          type: productForm.type,
          isActive: true,
        })

        if (productForm.photoFile && created?.id) {
          await uploadCatalogItemPhoto(created.id, productForm.photoFile)
        }

        handleCloseModal()
        showNotification('✅ ¡Producto añadido a tu catálogo!')
      }
    } catch (saveError) {
      showNotification(`⚠️ ${getFriendlyErrorMessage(saveError)}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProduct = async (productId) => {
    try {
      if (usesLegacyServices) {
        await removeService(productId)
      } else {
        await removeCatalogItem(productId)
      }
      showNotification('🗑️ Producto eliminado del catálogo')
    } catch (deleteError) {
      showNotification(`⚠️ ${getFriendlyErrorMessage(deleteError)}`)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-text-medium">Cargando catálogo...</p>
      </div>
    )
  }

  if (notFound || (!targetBusiness && tenantSlug)) {
    return (
      <div className={`flex-1 flex flex-col items-center justify-center p-6 text-center ${catalogCornerClass}`} style={cornerStyleVars}>
        <div className="bg-card p-8 rounded-[var(--catalog-card-radius)] max-w-md w-full border border-border-custom shadow-md space-y-4">
          <div className="text-5xl">🔍</div>
          <h2 className="text-xl font-bold text-text-dark">
            Catálogo no encontrado
          </h2>
          <p className="text-xs sm:text-sm text-text-medium">
            No existe un catálogo público para{' '}
            <span className="font-mono font-semibold text-primary-dark">
              /{tenantSlug}
            </span>
            . Puede que el negocio aún esté en revisión.
          </p>
          <button
            type="button"
            onClick={() => navigate('/feed')}
            className="w-full py-2.5 px-4 rounded-[var(--catalog-control-radius)] bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all cursor-pointer"
          >
            Ver catálogo de ejemplo
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`flex-1 flex flex-col items-center justify-center p-6 text-center ${catalogCornerClass}`} style={cornerStyleVars}>
        <div className="bg-card p-8 rounded-[var(--catalog-card-radius)] max-w-md w-full border border-border-custom shadow-md space-y-4">
          <div className="text-5xl">📡</div>
          <h2 className="text-xl font-bold text-text-dark">
            No pudimos cargar el catálogo
          </h2>
          <p className="text-xs sm:text-sm text-text-medium">
            {error.message || 'Revisa tu conexión e inténtalo de nuevo.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full py-2.5 px-4 rounded-[var(--catalog-control-radius)] bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reintentar</span>
          </button>
        </div>
      </div>
    )
  }

  // Vista ampliada de un ítem concreto: /:slug/catalogo/:itemId
  if (itemId) {
    if (!selectedItem) {
      return (
        <div
          className={`flex-1 w-full min-h-[calc(100vh-65px)] px-4 pt-6 pb-16 flex items-center justify-center ${catalogCornerClass}`}
          style={{ background: theme.background, ...cornerStyleVars }}
        >
          <div
            className="text-center p-8 rounded-[var(--catalog-card-radius)] border max-w-md w-full space-y-4 shadow-md"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.borderColor,
              color: theme.textColor,
            }}
          >
            <div className="text-5xl">🔍</div>
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: theme.fontHeading }}
            >
              Producto no encontrado
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: theme.textLight }}>
              El enlace puede haber caducado o el producto ya no está
              disponible en este catálogo.
            </p>
            <button
              type="button"
              onClick={() => navigate(catalogUrl)}
              className="w-full py-2.5 px-4 rounded-[var(--catalog-control-radius)] text-sm font-semibold text-white transition-all hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: theme.accent }}
            >
              Volver al catálogo
            </button>
          </div>
        </div>
      )
    }

    return (
      <CatalogItemDetail
        key={selectedItem.id}
        item={selectedItem}
        businessName={businessName}
        businessSlug={catalogSlug}
        whatsapp={whatsapp}
        theme={theme}
        cornerStyle={cornerStyle}
        isOwner={isOwner}
        onBack={() => navigate(catalogUrl)}
      />
    )
  }

  return (
    <div
      className={`flex-1 w-full min-h-[calc(100vh-65px)] px-4 pt-6 pb-16 transition-all duration-300 ${catalogCornerClass}`}
      style={{ background: theme.background, ...cornerStyleVars }}
    >
      <div className="max-w-[900px] mx-auto">
        {/* Barra superior de acciones */}
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-[var(--catalog-control-radius)] transition-all duration-300 hover:opacity-90 shadow-xs cursor-pointer"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.borderColor,
                color: theme.textColor,
              }}
              onClick={() => navigate(backUrl)}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al perfil</span>
            </button>

            <button
              type="button"
              onClick={handleShareCatalog}
              className="inline-flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-[var(--catalog-control-radius)] transition-all duration-300 hover:opacity-90 shadow-xs cursor-pointer"
              style={{
                backgroundColor: `${theme.accent}12`,
                borderColor: `${theme.accent}40`,
                color: theme.isDark ? '#ffffff' : theme.textColor,
              }}
              title="Compartir el enlace público de este catálogo"
            >
              <Share2
                className="w-4 h-4"
                style={{ color: theme.accent }}
              />
              <span>Compartir</span>
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-[var(--catalog-control-radius)] transition-all duration-300 hover:opacity-90 shadow-xs cursor-pointer"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor,
                  color: theme.textColor,
                }}
                title="Generar código QR del catálogo"
              >
                <QrCode
                  className="w-4 h-4"
                  style={{ color: theme.accent }}
                />
                <span>QR</span>
              </button>
            )}
          </div>

          {/* Botón para añadir producto si es dueño */}
          {isOwner && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="py-2 px-4 rounded-[var(--catalog-control-radius)] text-xs sm:text-sm font-bold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: theme.accent }}
            >
              <Plus className="w-4 h-4" />
              <span>Añadir Producto</span>
            </button>
          )}
        </div>

        {/* Encabezado del catálogo */}
        <div className="text-center mb-8">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--catalog-pill-radius)] text-xs font-bold border mb-2"
            style={{
              backgroundColor: `${theme.accent}20`,
              borderColor: `${theme.accent}40`,
              color: theme.isDark ? '#ffffff' : theme.textColor,
            }}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Catálogo Oficial
          </span>
          <h1
            className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight"
            style={{
              fontFamily: theme.fontHeading,
              color: theme.textColor,
            }}
          >
            {businessName}
          </h1>
          <p
            className="text-xs sm:text-sm mt-1.5 max-w-md mx-auto"
            style={{
              fontFamily: theme.fontBody,
              color: theme.textLight,
            }}
          >
            Explora los productos y servicios disponibles para solicitar directamente por WhatsApp
          </p>
        </div>

        {/* Estilo de presentación + cuadrícula de productos */}
        {items.length > 0 ? (
          <>
            <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <div className="text-center sm:text-left">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{
                    color: theme.textLight,
                    fontFamily: theme.fontBody,
                  }}
                >
                  Estilo de presentación
                </p>
                <p
                  className="mt-0.5 text-xs"
                  style={{
                    color: theme.textLight,
                    fontFamily: theme.fontBody,
                  }}
                >
                  <span className="font-semibold" style={{ color: theme.textColor }}>
                    {activeLayoutMeta.name}
                  </span>
                  <span className="hidden sm:inline">
                    {' '}
                    — {activeLayoutMeta.description}
                  </span>
                </p>
              </div>

              <CatalogLayoutSwitcher
                value={activeLayout}
                onChange={handleLayoutChange}
                theme={theme}
              />
            </div>

            <div
              key={activeLayout}
              className={`catalog-view catalog-view-${activeLayout} ${LAYOUT_GRID_CLASS[activeLayout]}`}
            >
              {items.map((item, index) => {
                const detailPath = getCatalogItemPath(catalogSlug, item.id)
                return (
                  <CatalogItemCard
                    key={item.id}
                    layout={activeLayout}
                    item={item}
                    index={index}
                    whatsapp={whatsapp}
                    detailUrl={detailPath}
                    onOpen={detailPath ? () => navigate(detailPath) : undefined}
                    onEdit={isOwner ? handleEditProduct : undefined}
                    onDelete={isOwner ? handleDeleteProduct : undefined}
                    theme={theme}
                  />
                )
              })}
            </div>
          </>
        ) : (
          <div
            className="text-center py-16 px-5 rounded-[var(--catalog-card-radius)] border max-w-md mx-auto space-y-4 shadow-sm"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.borderColor,
              color: theme.textColor,
            }}
          >
            <div className="text-5xl">📋</div>
            <div>
              <h3 className="text-lg font-bold">
                Catálogo en preparación
              </h3>
              <p
                className="text-xs sm:text-sm mt-1"
                style={{ color: theme.textLight }}
              >
                {isOwner
                  ? 'Aún no has añadido productos a tu catálogo. ¡Comienza ahora para recibir pedidos!'
                  : 'Este negocio aún no ha añadido servicios a su catálogo.'}
              </p>
            </div>

            {isOwner && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="py-2.5 px-5 rounded-[var(--catalog-control-radius)] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <Plus className="w-4 h-4" />
                <span>Añadir mi primer producto</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal para añadir o editar producto */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="rounded-[var(--catalog-card-radius)] shadow-2xl border max-w-[480px] w-full overflow-hidden animate-slide-up"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.borderColor,
              color: theme.textColor,
            }}
          >
            <div
              className="p-5 border-b flex items-center justify-between"
              style={{
                borderColor: theme.borderColor,
                backgroundColor: `${theme.accent}10`,
              }}
            >
              <div className="flex items-center gap-2">
                {editingItem ? (
                  <Pencil className="w-5 h-5" style={{ color: theme.accent }} />
                ) : (
                  <PackagePlus
                    className="w-5 h-5"
                    style={{ color: theme.accent }}
                  />
                )}
                <h3 className="text-base font-bold">
                  {editingItem
                    ? 'Editar Producto o Servicio'
                    : 'Añadir Producto o Servicio'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1 rounded-[var(--catalog-control-radius)] opacity-70 hover:opacity-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-85">
                  Nombre del producto o servicio <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Galletas Red Velvet Especiales (Caja x6)"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full py-2.5 px-3.5 rounded-[var(--catalog-control-radius)] border text-sm outline-none transition-all"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-85">
                  Precio (USD) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="Ej: 15.00"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className="w-full py-2.5 px-3.5 rounded-[var(--catalog-control-radius)] border text-sm outline-none transition-all"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              {(!editingItem || !usesLegacyServices) && (
                <div>
                  <label className="block text-xs font-bold mb-1.5 opacity-85">
                    Tipo
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'service', label: 'Servicio' },
                      { id: 'product', label: 'Producto' },
                    ].map((option) => {
                      const active = productForm.type === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              type: option.id,
                            }))
                          }
                          className="py-2 px-3 rounded-[var(--catalog-control-radius)] border text-xs font-semibold transition-all cursor-pointer"
                          style={{
                            backgroundColor: active
                              ? theme.accent
                              : `${theme.accent}0a`,
                            borderColor: active
                              ? theme.accent
                              : theme.borderColor,
                            color: active ? '#ffffff' : theme.textColor,
                          }}
                          aria-pressed={active}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-85">
                  Descripción o Detalles
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe los ingredientes, presentación o lo que incluye este producto..."
                  value={productForm.details}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, details: e.target.value }))
                  }
                  className="w-full py-2 px-3.5 rounded-[var(--catalog-control-radius)] border text-sm outline-none transition-all resize-none"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              {/* Subida de foto del producto */}
              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-85">
                  Foto del producto (opcional)
                </label>
                <div
                  className="flex items-center gap-3 p-3 rounded-[var(--catalog-control-radius)] border"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                  }}
                >
                  <div
                    className="w-14 h-14 rounded-[var(--catalog-control-radius)] border overflow-hidden flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    {productForm.photo ? (
                      <img
                        src={productForm.photo}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-text-light" />
                    )}
                  </div>
                  <div>
                    <label
                      className="py-1.5 px-3 rounded-[var(--catalog-control-radius)] text-white text-xs font-bold cursor-pointer hover:opacity-90 transition-all inline-flex items-center gap-1.5 shadow-xs"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{productForm.photo ? 'Cambiar imagen' : 'Subir imagen'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                    </label>
                    {((!editingItem && productForm.photo) ||
                      (editingItem && productForm.photoFile)) && (
                      <button
                        type="button"
                        onClick={handleDiscardPhotoChange}
                        className="ml-2 text-xs text-red-500 hover:underline cursor-pointer"
                      >
                        {editingItem ? 'Descartar cambio' : 'Quitar'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-[var(--catalog-control-radius)] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                  style={{ backgroundColor: theme.accent }}
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>
                    {saving
                      ? 'Guardando...'
                      : editingItem
                        ? 'Guardar cambios'
                        : 'Guardar en el Catálogo'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="py-3 px-4 rounded-[var(--catalog-control-radius)] border text-xs sm:text-sm font-semibold transition-all cursor-pointer opacity-80 hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showQrModal && (
        <Suspense fallback={null}>
          <CatalogQrModal
            onClose={() => setShowQrModal(false)}
            business={targetBusiness}
            accountStatus={accountStatus}
          />
        </Suspense>
      )}

      {/* Toast de confirmación flotante */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-whatsapp text-white py-3 px-6 rounded-[var(--catalog-card-radius)] shadow-xl text-sm font-semibold z-[1000] animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  )
}
