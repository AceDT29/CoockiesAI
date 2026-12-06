import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthBackground from '../components/AuthBackground'
import ThemeCustomizer from '../components/ThemeCustomizer'
import CustomizationTour from '../components/CustomizationTour'
import { useCustomizationTour } from '../hooks/useCustomizationTour'
import { DEFAULT_THEME } from '../constants/themeTemplates'
import {
  formatWhatsappForDisplay,
  normalizeVenezuelanWhatsapp,
} from '../utils/whatsapp'
import {
  Store,
  Mail,
  Lock,
  Phone,
  Tag,
  Upload,
  X,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react'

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

export default function RegisterPage() {
  const navigate = useNavigate()
  const { registerBusiness, authError, clearAuthError } = useAuth()

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    email: '',
    password: '',
    confirmPassword: '',
    whatsapp: '',
    category: CATEGORIES[0],
    tagline: '',
    photo: '',
    theme: DEFAULT_THEME,
    gradient: DEFAULT_THEME.navbar,
    gradientPreset: DEFAULT_THEME.id,
  })

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [logoFile, setLogoFile] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const visibleError = error || authError
  const normalizedWhatsapp = normalizeVenezuelanWhatsapp(formData.whatsapp)
  const whatsappPreview = formatWhatsappForDisplay(formData.whatsapp)

  const handleFormChange = (event) => {
    // Los errores de validación de imagen se muestran al elegir archivo; no
    // los borramos con el mismo cambio que los provoca.
    if (event?.target?.type === 'file') return
    setError('')
    clearAuthError()
  }

  // Tutorial de personalización: se abre solo la primera vez que el usuario
  // llega a la sección de diseño durante el registro.
  const tour = useCustomizationTour({
    autoStart: true,
    autoStartSelector: '[data-tour="studio"]',
  })

  // Auto-generate slug from business name
  const handleNameChange = (e) => {
    const name = e.target.value
    const update = { name }
    if (!slugManuallyEdited) {
      update.slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    }
    setFormData((prev) => ({ ...prev, ...update }))
  }

  // Guarda el archivo real para subirlo como binario al backend y una
  // vista previa local (data URL) solo para el formulario.
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen (JPG, PNG o WEBP).')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe superar los 5MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => {
      setLogoFile(file)
      setFormData((prev) => ({ ...prev, photo: ev.target.result }))
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleRemovePhoto = () => {
    setLogoFile(null)
    setFormData((prev) => ({ ...prev, photo: '' }))
  }

  // Al salir del campo mostramos el número ya listo para WhatsApp, sin
  // sorprender al usuario mientras escribe.
  const handleWhatsappBlur = () => {
    setFormData((prev) => ({
      ...prev,
      whatsapp: normalizeVenezuelanWhatsapp(prev.whatsapp),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validations
    if (!formData.name.trim()) {
      setError('Por favor ingresa el nombre de tu negocio.')
      return
    }

    if (!formData.email.trim()) {
      setError('Por favor ingresa un correo electrónico.')
      return
    }

    if (!formData.password) {
      setError('Por favor ingresa una contraseña.')
      return
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    if (!formData.whatsapp.trim()) {
      setError('Ingresa el número de WhatsApp para recibir pedidos de tus clientes.')
      return
    }

    const whatsapp = normalizeVenezuelanWhatsapp(formData.whatsapp)
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setError(
        'El número de WhatsApp no parece válido. Ejemplo: 0412 678 1458.'
      )
      return
    }

    setFormData((prev) => ({ ...prev, whatsapp }))
    setIsSubmitting(true)

    const result = await registerBusiness({
      name: formData.name,
      slug: formData.slug || formData.name,
      email: formData.email,
      password: formData.password,
      whatsapp,
      category: formData.category,
      tagline: formData.tagline,
      logoFile,
      theme: formData.theme,
      gradient: formData.theme.navbar,
      gradientPreset: formData.theme.preset || formData.theme.id,
    })

    if (!result.success) {
      setError(
        result.error || 'No pudimos crear tu cuenta. Inténtalo de nuevo.'
      )
      setIsSubmitting(false)
      return
    }

    // El backend crea el negocio en pending_approval: mostrar la vista de espera.
    navigate('/pendiente', { replace: true })
  }

  return (
    <AuthBackground contentClassName="items-center justify-start px-4 py-8">
      <div className="bg-card/95 rounded-3xl shadow-[0_20px_60px_rgba(45,32,19,0.28)] border border-white/60 max-w-[660px] w-full overflow-hidden transition-all duration-300">
        {/* Encabezado visual */}
        <div className="bg-gradient-to-r from-primary-light/40 via-primary/30 to-primary-dark/30 p-6 sm:p-8 border-b border-border-custom text-center relative">
          <div className="inline-flex p-3 rounded-2xl bg-white shadow-md text-primary-dark mb-3">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-dark">
            Registra tu Negocio
          </h1>
          <p className="text-xs sm:text-sm text-text-medium mt-1 max-w-md mx-auto">
            Crea el perfil interactivo de tu marca con colores personalizados, catálogo y pedidos a WhatsApp.
          </p>
        </div>

        {/* Mensaje de error general */}
        {visibleError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mx-6 sm:mx-8 mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{visibleError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          onChange={handleFormChange}
          className="p-6 sm:p-8 space-y-6"
        >
          {/* SECCIÓN 1: IDENTIDAD DEL NEGOCIO */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border-custom">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-text-dark uppercase tracking-wider">
                1. Datos de tu Negocio
              </h2>
            </div>

            {/* Nombre del negocio */}
            <div>
              <label className="block text-xs font-semibold text-text-medium mb-1.5">
                Nombre del Negocio <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Ej: Galletas & Delicias Artesanales"
                  value={formData.name}
                  onChange={handleNameChange}
                  className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                />
                <Store className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
              </div>
            </div>

            {/* URL personalizada / Slug */}
            <div>
              <label className="block text-xs font-semibold text-text-medium mb-1.5">
                Tu enlace exclusivo en CocoteroAI
              </label>
              <div className="flex items-center rounded-xl border-[1.5px] border-border-custom bg-cream overflow-hidden focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]">
                <span className="bg-cream/80 px-3 py-2.5 text-xs text-text-light border-r border-border-custom font-mono">
                  cocoteroai.app/
                </span>
                <input
                  type="text"
                  placeholder="mi-negocio"
                  value={formData.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true)
                    setFormData((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                    }))
                  }}
                  autoCapitalize="none" autoCorrect="off" spellCheck={false} className="flex-1 py-2.5 px-3 bg-transparent text-text-dark text-sm outline-none font-mono"
                />
              </div>
              <p className="text-[11px] text-text-light mt-1">
                Tus clientes verán tu catálogo y perfil en esta dirección.
              </p>
            </div>

            {/* Categoría y WhatsApp en dos columnas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-medium mb-1.5">
                  Categoría
                </label>
                <div className="relative">
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none cursor-pointer focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)] appearance-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Tag className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-medium mb-1.5">
                  WhatsApp para pedidos <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 0412 678 1458"
                    value={formData.whatsapp}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, whatsapp: e.target.value }))
                    }
                    onBlur={handleWhatsappBlur}
                    inputMode="tel"
                    autoComplete="tel"
                    aria-describedby="whatsapp-help"
                    className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                  />
                  <Phone className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
                </div>
                <p id="whatsapp-help" className="text-[10px] text-text-light mt-0.5">
                  Escribe tu número como lo usas (0412…). Añadimos el 58 por ti.
                </p>
                {normalizedWhatsapp.replace(/\D/g, '').length >= 10 && (
                  <p className="mt-1 text-[10px] font-semibold text-primary-dark">
                    Se guardará como {whatsappPreview}
                  </p>
                )}
              </div>
            </div>

            {/* Eslogan o descripción corta */}
            <div>
              <label className="block text-xs font-semibold text-text-medium mb-1.5">
                Eslogan o Descripción Corta
              </label>
              <textarea
                rows={2}
                placeholder="Ej: Postres hechos con amor para endulzar cada momento."
                value={formData.tagline}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, tagline: e.target.value }))
                }
                className="w-full py-2 px-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)] resize-none"
              />
            </div>
          </div>

          {/* SECCIÓN 2: IDENTIDAD VISUAL & BRANDING */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-border-custom">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-text-dark uppercase tracking-wider">
                2. Foto de Perfil & Estilo Visual
              </h2>
            </div>

            {/* Foto de perfil / Logo */}
            <div>
              <label className="block text-xs font-semibold text-text-medium mb-1.5">
                Logo o Foto de Perfil del Negocio
              </label>

              <div className="flex items-center gap-4 p-3 bg-cream rounded-2xl border border-border-custom">
                <div className="w-16 h-16 rounded-full border-2 border-primary-light bg-card shadow-sm overflow-hidden flex items-center justify-center shrink-0">
                  {formData.photo ? (
                    <img
                      src={formData.photo}
                      alt="Logo del negocio"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Store className="w-7 h-7 text-primary" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <label className="py-1.5 px-3 bg-primary text-white text-xs font-medium rounded-lg cursor-pointer hover:bg-primary-dark transition-all flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{formData.photo ? 'Cambiar Foto' : 'Subir Imagen'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {formData.photo && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="py-1.5 px-2.5 bg-red-100 text-red-600 text-xs font-medium rounded-lg hover:bg-red-200 transition-all flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-text-light mt-1">
                    Recomendado: imagen cuadrada (JPG, PNG).
                  </p>
                </div>
              </div>
            </div>

            {/* Personalizador de Tema completo: Fondo, Navbar y Elementos con Plantillas */}
            <div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 mb-1.5"
                data-tour="studio"
              >
                <label className="block text-xs font-semibold text-text-medium">
                  Paleta de Colores & Diseño del Negocio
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
                value={formData.theme}
                onChange={(theme) => {
                  setFormData((prev) => ({
                    ...prev,
                    theme,
                    gradient: theme.navbar,
                    gradientPreset: theme.preset || theme.id,
                  }))
                }}
                businessName={formData.name}
                businessLogo={formData.photo}
              />
            </div>
          </div>

          {/* SECCIÓN 3: ACCESO Y SEGURIDAD */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-border-custom">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-text-dark uppercase tracking-wider">
                3. Cuenta de Acceso
              </h2>
            </div>

            {/* Correo */}
            <div>
              <label className="block text-xs font-semibold text-text-medium mb-1.5">
                Correo Electrónico <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="contacto@minegocio.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full py-2.5 pl-10 pr-3.5 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                />
                <Mail className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
              </div>
            </div>

            {/* Contraseñas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-medium mb-1.5">
                  Contraseña <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, password: e.target.value }))
                    }
                    autoComplete="new-password"
                    className="w-full py-2.5 pl-10 pr-11 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                  />
                  <Lock className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={showPassword}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-light transition-colors hover:bg-cream hover:text-text-dark cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-medium mb-1.5">
                  Confirmar Contraseña <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Repite la contraseña"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    autoComplete="new-password"
                    className="w-full py-2.5 pl-10 pr-11 border-[1.5px] border-border-custom rounded-xl bg-cream text-text-dark text-sm outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
                  />
                  <Lock className="w-4 h-4 text-text-light absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    aria-label={
                      showConfirmPassword
                        ? 'Ocultar confirmación de contraseña'
                        : 'Mostrar confirmación de contraseña'
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-light transition-colors hover:bg-cream hover:text-text-dark cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Botón de envío */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              data-tour="save"
              className="w-full py-3.5 px-6 rounded-2xl font-semibold text-white bg-gradient-to-r from-primary to-primary-dark shadow-[0_4px_16px_rgba(180,150,100,0.25)] hover:shadow-[0_8px_24px_rgba(180,150,100,0.35)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? 'Registrando...' : 'Completar Registro'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Link para Iniciar Sesión */}
          <div className="text-center pt-2">
            <p className="text-xs text-text-medium">
              ¿Ya registraste tu negocio?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary-dark hover:underline"
              >
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </form>
      </div>

      {tour.open && (
        <CustomizationTour
          open={tour.open}
          onClose={tour.close}
          context="register"
        />
      )}
    </AuthBackground>
  )
}
