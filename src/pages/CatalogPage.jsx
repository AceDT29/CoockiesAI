import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { normalizeTheme } from '../constants/themeTemplates'
import ServiceCard from '../components/ServiceCard'
import {
  ArrowLeft,
  ShoppingBag,
  Plus,
  X,
  Upload,
  Check,
  PackagePlus,
} from 'lucide-react'

export default function CatalogPage() {
  const navigate = useNavigate()
  const { tenantSlug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    getBusinessBySlug,
    currentUser,
    demoBusiness,
    addService,
    removeService,
  } = useAuth()
  const { data } = useData()

  // Determinar negocio
  let targetBusiness = null
  if (tenantSlug) {
    targetBusiness = getBusinessBySlug(tenantSlug)
  } else {
    targetBusiness = currentUser || demoBusiness
  }

  const theme = normalizeTheme(targetBusiness)

  const isOwner = Boolean(
    currentUser && targetBusiness && currentUser.id === targetBusiness.id
  )

  const businessName = targetBusiness?.name || data.profile.name
  const whatsapp = targetBusiness?.whatsapp || data.profile.whatsapp
  const services = targetBusiness?.services || data.services || []
  const backUrl = tenantSlug
    ? `/${tenantSlug}`
    : targetBusiness?.slug
    ? `/${targetBusiness.slug}`
    : '/feed'

  // Modal para añadir producto
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState('')

  // Formulario del nuevo producto
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    details: '',
    photo: '',
  })

  // Si llega con query param `?add=true`, abrir automáticamente el formulario
  useEffect(() => {
    if (searchParams.get('add') === 'true' && isOwner) {
      setShowAddModal(true)
    }
  }, [searchParams, isOwner])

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

    const reader = new FileReader()
    reader.onload = (ev) => {
      setNewProduct((prev) => ({ ...prev, photo: ev.target.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProduct = (e) => {
    e.preventDefault()
    if (!newProduct.name.trim()) return

    addService(targetBusiness.id, {
      name: newProduct.name.trim(),
      price: parseFloat(newProduct.price) || 0,
      details: newProduct.details.trim(),
      photo: newProduct.photo,
    })

    setNewProduct({
      name: '',
      price: '',
      details: '',
      photo: '',
    })

    handleCloseModal()
    showNotification('✅ ¡Producto añadido a tu catálogo!')
  }

  const handleDeleteProduct = (serviceId) => {
    removeService(targetBusiness.id, serviceId)
    showNotification('🗑️ Producto eliminado del catálogo')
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
        {services.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                whatsapp={whatsapp}
                onDelete={isOwner ? handleDeleteProduct : undefined}
                theme={theme}
              />
            ))}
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
      {showAddModal && (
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
                      <span className="text-2xl">🍪</span>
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
                          setNewProduct((prev) => ({ ...prev, photo: '' }))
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
                  className="flex-1 py-3 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Check className="w-4 h-4" />
                  <span>Guardar en el Catálogo</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="py-3 px-4 border rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer opacity-80 hover:opacity-100"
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
