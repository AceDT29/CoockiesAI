import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFriendlyErrorMessage } from '../constants/authStatus'
import { useBusinessView } from '../hooks/useBusinessView'
import { getBusinessItems } from '../services/adapters'
import { getCatalogItemPath } from '../utils/whatsapp'
import { normalizeTheme } from '../constants/themeTemplates'
import ServiceCard from '../components/ServiceCard'
import CatalogItemDetail from '../components/CatalogItemDetail'
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Loader2,
  PackagePlus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Upload,
  X,
} from 'lucide-react'

const EMPTY_PRODUCT = {
  name: '',
  price: '',
  details: '',
  photo: '',
  photoFile: null,
}

export default function CatalogPage() {
  const navigate = useNavigate()
  const { tenantSlug, itemId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  const {
    removeService,
    addCatalogItem,
    removeCatalogItem,
    uploadCatalogItemPhoto,
  } = useAuth()

  const { targetBusiness, isOwner, loading, notFound, error } =
    useBusinessView(tenantSlug)

  const theme = normalizeTheme(targetBusiness)
  const { model, items } = getBusinessItems(targetBusiness)
  const usesLegacyServices = model === 'services'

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

  // Modal para añadir producto
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState('')
  const [saving, setSaving] = useState(false)
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT)

  // `?add=true` abre el modal sin necesidad de un efecto de sincronización.
  const shouldAutoOpenAdd = searchParams.get('add') === 'true' && isOwner
  const isAddModalOpen = showAddModal || shouldAutoOpenAdd

  const showNotification = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    if (searchParams.get('add')) {
      searchParams.delete('add')
      setSearchParams(searchParams, { replace: true })
    }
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
      setNewProduct((prev) => ({
        ...prev,
        photo: ev.target.result,
        photoFile: file,
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault()
    if (!newProduct.name.trim() || saving) return

    setSaving(true)

    try {
      const payload = {
        name: newProduct.name.trim(),
        price: parseFloat(newProduct.price) || 0,
        details: newProduct.details.trim(),
        type: 'service',
        isActive: true,
      }

      // El catálogo nuevo es la fuente de verdad. Si el negocio venía del
      // modelo legacy, `addCatalogItem` migra sus servicios antes de crear.
      const created = await addCatalogItem(payload)

      if (newProduct.photoFile && created?.id) {
        await uploadCatalogItemPhoto(created.id, newProduct.photoFile)
      }

      setNewProduct(EMPTY_PRODUCT)
      handleCloseModal()
      showNotification('✅ ¡Producto añadido a tu catálogo!')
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
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-card rounded-3xl p-8 max-w-md w-full border border-border-custom shadow-md space-y-4">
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
            className="w-full py-2.5 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all cursor-pointer"
          >
            Ver catálogo de ejemplo
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-card rounded-3xl p-8 max-w-md w-full border border-border-custom shadow-md space-y-4">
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
            className="w-full py-2.5 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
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
          className="flex-1 w-full min-h-[calc(100vh-65px)] px-4 pt-6 pb-16 flex items-center justify-center"
          style={{ background: theme.background }}
        >
          <div
            className="text-center p-8 rounded-3xl border max-w-md w-full space-y-4 shadow-md"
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
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 cursor-pointer"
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
        isOwner={isOwner}
        onBack={() => navigate(catalogUrl)}
      />
    )
  }

  return (
    <div
      className="flex-1 w-full min-h-[calc(100vh-65px)] px-4 pt-6 pb-16 transition-all duration-300"
      style={{ background: theme.background }}
    >
      <div className="max-w-[900px] mx-auto">
        {/* Barra superior de acciones */}
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-xl transition-all duration-300 hover:opacity-90 shadow-xs cursor-pointer"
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

          {/* Botón para añadir producto si es dueño */}
          {isOwner && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="py-2 px-4 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all inline-flex items-center gap-1.5 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mb-2"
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

        {/* Cuadrícula de servicios / productos */}
        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const detailPath = getCatalogItemPath(catalogSlug, item.id)
              return (
                <ServiceCard
                  key={item.id}
                  service={item}
                  whatsapp={whatsapp}
                  detailUrl={detailPath}
                  onOpen={detailPath ? () => navigate(detailPath) : undefined}
                  onDelete={isOwner ? handleDeleteProduct : undefined}
                  theme={theme}
                />
              )
            })}
          </div>
        ) : (
          <div
            className="text-center py-16 px-5 rounded-3xl border max-w-md mx-auto space-y-4 shadow-sm"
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
                onClick={() => setShowAddModal(true)}
                className="py-2.5 px-5 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <Plus className="w-4 h-4" />
                <span>Añadir mi primer producto</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal para añadir producto */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="rounded-3xl shadow-2xl border max-w-[480px] w-full overflow-hidden animate-slide-up"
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
                <PackagePlus className="w-5 h-5" style={{ color: theme.accent }} />
                <h3 className="text-base font-bold">
                  Añadir Producto o Servicio
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1 rounded-xl opacity-70 hover:opacity-100 transition-all cursor-pointer"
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
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full py-2.5 px-3.5 border rounded-xl text-sm outline-none transition-all"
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
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className="w-full py-2.5 px-3.5 border rounded-xl text-sm outline-none transition-all"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-85">
                  Descripción o Detalles
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe los ingredientes, presentación o lo que incluye este producto..."
                  value={newProduct.details}
                  onChange={(e) =>
                    setNewProduct((prev) => ({ ...prev, details: e.target.value }))
                  }
                  className="w-full py-2 px-3.5 border rounded-xl text-sm outline-none transition-all resize-none"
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
                  className="flex items-center gap-3 p-3 rounded-2xl border"
                  style={{
                    backgroundColor: `${theme.accent}0a`,
                    borderColor: theme.borderColor,
                  }}
                >
                  <div
                    className="w-14 h-14 rounded-xl border overflow-hidden flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    {newProduct.photo ? (
                      <img
                        src={newProduct.photo}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-text-light" />
                    )}
                  </div>
                  <div>
                    <label
                      className="py-1.5 px-3 text-white text-xs font-bold rounded-xl cursor-pointer hover:opacity-90 transition-all inline-flex items-center gap-1.5 shadow-xs"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{newProduct.photo ? 'Cambiar imagen' : 'Subir imagen'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                    </label>
                    {newProduct.photo && (
                      <button
                        type="button"
                        onClick={() =>
                          setNewProduct((prev) => ({
                            ...prev,
                            photo: '',
                            photoFile: null,
                          }))
                        }
                        className="ml-2 text-xs text-red-500 hover:underline cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                  style={{ backgroundColor: theme.accent }}
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>{saving ? 'Guardando...' : 'Guardar en el Catálogo'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="py-3 px-4 border rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer opacity-80 hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* Toast de confirmación flotante */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-whatsapp text-white py-3 px-6 rounded-2xl shadow-xl text-sm font-semibold z-[1000] animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  )
}
