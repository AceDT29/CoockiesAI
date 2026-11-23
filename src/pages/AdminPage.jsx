import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeCustomizer from '../components/ThemeCustomizer'
import { normalizeTheme, DEFAULT_THEME } from '../constants/themeTemplates'
import { SocialIcon } from '../constants/socialIcons'
import {
  Store,
  ExternalLink,
  LogOut,
  Save,
  Plus,
  Trash2,
  Upload,
  X,
  Lock,
  Sparkles,
  Phone,
  Tag,
  Palette,
  ShoppingBag,
} from 'lucide-react'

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
  'py-2.5 px-5 rounded-xl text-sm font-semibold transition-all duration-300 inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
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

export default function AdminPage() {
  const navigate = useNavigate()
  const { currentUser, logout, updateBusiness } = useAuth()

  const [toast, setToast] = useState('')

  // Estados locales basados en el negocio del usuario actual
  const [businessData, setBusinessData] = useState({
    name: '',
    slug: '',
    category: '',
    tagline: '',
    whatsapp: '',
    photo: '',
    theme: DEFAULT_THEME,
    gradient: DEFAULT_THEME.navbar,
    gradientPreset: DEFAULT_THEME.id,
    socialLinks: [],
    services: [],
  })

  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    if (!currentUser) {
      navigate('/login')
      return
    }

    const businessTheme = normalizeTheme(currentUser)

    setBusinessData({
      name: currentUser.name || '',
      slug: currentUser.slug || '',
      category: currentUser.category || CATEGORIES[0],
      tagline: currentUser.tagline || '',
      whatsapp: currentUser.whatsapp || '',
      photo: currentUser.photo || '',
      theme: businessTheme,
      gradient: businessTheme.navbar,
      gradientPreset: businessTheme.preset || businessTheme.id,
      socialLinks: currentUser.socialLinks || [],
      services: currentUser.services || [],
    })
  }, [currentUser, navigate])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // Guardar datos generales del negocio
  const handleSaveBusinessInfo = () => {
    if (!currentUser) return
    updateBusiness(currentUser.id, {
      name: businessData.name,
      slug: businessData.slug,
      category: businessData.category,
      tagline: businessData.tagline,
      whatsapp: businessData.whatsapp,
      photo: businessData.photo,
      theme: businessData.theme,
      gradient: businessData.theme.navbar,
      gradientPreset: businessData.theme.preset || businessData.theme.id,
    })
    showToast('✅ Información y colores actualizados')
  }

  // Foto de perfil / Logo
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setBusinessData((prev) => ({ ...prev, photo: ev.target.result }))
    }
    reader.readAsDataURL(file)
  }

  // Redes sociales
  const handleAddSocialLink = () => {
    const newLink = {
      id: Date.now(),
      name: 'Instagram',
      url: '',
      icon: 'instagram',
    }
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newLink],
    }))
  }

  const handleSocialChange = (id, field, value) => {
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((l) => {
        if (l.id !== id) return l
        if (field === 'icon') {
          const option = SOCIAL_OPTIONS.find((o) => o.value === value)
          return { ...l, icon: value, name: option?.label || value }
        }
        return { ...l, [field]: value }
      }),
    }))
  }

  const handleRemoveSocialLink = (id) => {
    setBusinessData((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((l) => l.id !== id),
    }))
  }

  const handleSaveSocials = () => {
    if (!currentUser) return
    updateBusiness(currentUser.id, {
      socialLinks: businessData.socialLinks,
    })
    showToast('✅ Enlaces y redes actualizados')
  }

  // Servicios
  const handleAddService = () => {
    const newService = {
      id: Date.now(),
      name: '',
      photo: '',
      price: 0,
      details: '',
    }
    setBusinessData((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }))
  }

  const handleServiceChange = (id, field, value) => {
    setBusinessData((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      ),
    }))
  }

  const handleServicePhotoUpload = (id, e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      handleServiceChange(id, 'photo', ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveService = (id) => {
    setBusinessData((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }))
  }

  const handleSaveServices = () => {
    if (!currentUser) return
    const processed = businessData.services.map((s) => ({
      ...s,
      price: parseFloat(s.price) || 0,
    }))
    updateBusiness(currentUser.id, {
      services: processed,
    })
    showToast('✅ Catálogo de servicios actualizado')
  }

  // Cambiar contraseña
  const handleChangePassword = () => {
    if (newPassword.length < 4) {
      showToast('⚠️ La contraseña debe tener al menos 4 caracteres')
      return
    }
    updateBusiness(currentUser.id, { password: newPassword })
    setNewPassword('')
    showToast('✅ Contraseña actualizada correctamente')
  }

  // Cerrar sesión
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!currentUser) return null

  return (
    <div className="flex-1 max-w-[760px] w-full mx-auto px-4 pt-6 pb-14">
      {/* Barra superior de estado */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3 bg-card p-4 sm:p-5 rounded-3xl border border-border-custom shadow-xs">
        <div className="flex items-center gap-3">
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
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-text-dark flex items-center gap-2">
              <span>{businessData.name || 'Mi Negocio'}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary-dark">
                Admin
              </span>
            </h1>
            <p className="text-xs text-text-light flex items-center gap-1">
              <span>Enlace:</span>
              <span className="font-mono text-primary-dark font-medium">
                /{businessData.slug}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/${businessData.slug}`}
            className="py-2 px-3 rounded-xl text-xs font-semibold bg-cream text-text-dark border border-border-custom hover:bg-cream/70 flex items-center gap-1.5 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Ver Perfil</span>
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
              WhatsApp para pedidos (código de país, sin +)
            </label>
            <input
              className={inputClass}
              value={businessData.whatsapp}
              onChange={(e) =>
                setBusinessData((prev) => ({ ...prev, whatsapp: e.target.value }))
              }
              placeholder="584121234567"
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
                <span className="text-2xl">🏪</span>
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
                  onClick={() =>
                    setBusinessData((prev) => ({ ...prev, photo: '' }))
                  }
                  className="ml-2 py-1.5 px-2.5 bg-red-100 text-red-600 text-xs font-medium rounded-lg hover:bg-red-200 transition-all inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Quitar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================
            PERSONALIZADOR DE COLORES: NAVBAR, BACKGROUND Y ELEMENTS
        ======================================================== */}
        <div className="mt-5 pt-4 border-t border-border-custom">
          <label className="block text-xs font-semibold text-text-medium mb-2">
            🎨 Paleta de Colores & Diseño (Navbar, Fondo y Tarjetas)
          </label>
          <ThemeCustomizer
            value={businessData.theme}
            onChange={(theme) => {
              setBusinessData((prev) => ({
                ...prev,
                theme,
                gradient: theme.navbar,
                gradientPreset: theme.preset || theme.id,
              }))
            }}
            businessName={businessData.name}
            businessLogo={businessData.photo}
          />
        </div>

        <div className="mt-6 pt-3">
          <button className={btnPrimary} onClick={handleSaveBusinessInfo}>
            <Save className="w-4 h-4" />
            <span>Guardar información y colores</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 2: REDES SOCIALES */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <span>🔗 Enlaces y Redes Sociales</span>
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
          <button className={btnPrimary} onClick={handleSaveSocials}>
            <Save className="w-4 h-4" />
            <span>Guardar redes</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 3: CATÁLOGO DE SERVICIOS */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <ShoppingBag className="w-5 h-5 text-primary" />
          <span>Servicios y Catálogo Interactivo</span>
        </h2>

        {businessData.services.map((service, idx) => (
          <div
            key={service.id}
            className="p-4 sm:p-5 bg-cream rounded-2xl mb-4 border border-border-custom/80"
          >
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-bold text-text-dark">
                Producto #{idx + 1}: {service.name || '(Sin título)'}
              </span>
              <button
                className={btnDanger}
                onClick={() => handleRemoveService(service.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Nombre del producto/servicio</label>
                <input
                  className={inputClass}
                  value={service.name}
                  onChange={(e) =>
                    handleServiceChange(service.id, 'name', e.target.value)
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
                  value={service.price}
                  onChange={(e) =>
                    handleServiceChange(service.id, 'price', e.target.value)
                  }
                />
              </div>
            </div>

            <div className="mt-3">
              <label className={labelClass}>Descripción o detalles</label>
              <textarea
                rows={2}
                className={`${inputClass} resize-y min-h-[60px]`}
                value={service.details}
                onChange={(e) =>
                  handleServiceChange(service.id, 'details', e.target.value)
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
                onChange={(e) => handleServicePhotoUpload(service.id, e)}
              />
              {service.photo && (
                <img
                  src={service.photo}
                  alt="Preview"
                  className="w-full max-h-[140px] object-cover rounded-xl mt-2 border border-border-custom"
                />
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 flex-wrap mt-4">
          <button className={btnSecondary} onClick={handleAddService}>
            <Plus className="w-4 h-4" />
            <span>Agregar producto</span>
          </button>
          <button className={btnPrimary} onClick={handleSaveServices}>
            <Save className="w-4 h-4" />
            <span>Guardar catálogo</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN 4: CAMBIO DE CONTRASEÑA */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <Lock className="w-5 h-5 text-primary" />
          <span>Seguridad de la Cuenta</span>
        </h2>

        <div className={fieldClass}>
          <label className={labelClass}>Nueva contraseña</label>
          <input
            type="password"
            className={inputClass}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mínimo 4 caracteres"
          />
        </div>

        <button className={btnPrimary} onClick={handleChangePassword}>
          <Lock className="w-4 h-4" />
          <span>Actualizar contraseña</span>
        </button>
      </div>

      {/* Toast de confirmación flotante */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-whatsapp text-white py-3 px-6 rounded-2xl shadow-xl text-sm font-semibold z-[1000] animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  )
}
