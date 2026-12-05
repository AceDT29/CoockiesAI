import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBusinessView } from '../hooks/useBusinessView'
import { getBusinessItems } from '../services/adapters'
import { normalizeTheme } from '../constants/themeTemplates'
import { SocialIcon } from '../constants/socialIcons'
import { toAbsoluteUrl } from '../utils/whatsapp'
import { shareOrCopy } from '../utils/share'
import ProfileCard from '../components/ProfileCard'
import SocialLinks from '../components/SocialLinks'
import {
  ShoppingBag,
  Plus,
  Settings,
  Check,
  X,
  ArrowRight,
  Loader2,
  RefreshCw,
  Share2,
} from 'lucide-react'

const SOCIAL_OPTIONS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'website', label: 'Sitio Web' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { tenantSlug } = useParams()
  const { addSocialLink } = useAuth()
  const { targetBusiness, isOwner, loading, notFound, error } =
    useBusinessView(tenantSlug)

  const theme = normalizeTheme(targetBusiness)
  const displayItems = getBusinessItems(targetBusiness).items

  // Estado del formulario rápido para añadir red
  const [showAddSocial, setShowAddSocial] = useState(false)
  const [socialPlatform, setSocialPlatform] = useState('instagram')
  const [socialName, setSocialName] = useState('Instagram')
  const [socialUrl, setSocialUrl] = useState('')
  const [toast, setToast] = useState('')

  const showNotification = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const handleSaveNewSocial = async (e) => {
    e.preventDefault()
    if (!socialUrl.trim() || !isOwner) return

    let formattedUrl = socialUrl.trim()
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`
    }

    try {
      await addSocialLink({
        icon: socialPlatform,
        name: socialName || socialPlatform,
        url: formattedUrl,
      })

      setSocialUrl('')
      setShowAddSocial(false)
      showNotification('✅ Red social añadida correctamente')
    } catch (saveError) {
      showNotification(`⚠️ ${saveError.message || 'No se pudo guardar la red social'}`)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-text-medium">Cargando negocio...</p>
      </div>
    )
  }

  if (notFound || (!targetBusiness && tenantSlug)) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-card rounded-3xl p-8 max-w-md w-full border border-border-custom shadow-md space-y-4">
          <div className="text-5xl">🔍</div>
          <h2 className="text-xl font-bold text-text-dark">
            Negocio no encontrado
          </h2>
          <p className="text-xs sm:text-sm text-text-medium">
            No existe un negocio público con el enlace{' '}
            <span className="font-mono font-semibold text-primary-dark">
              /{tenantSlug}
            </span>
            . Puede que aún esté en revisión o que el enlace haya cambiado.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              to="/register"
              className="w-full py-2.5 px-4 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all"
            >
              Registrar este negocio ahora
            </Link>
            <Link
              to="/"
              className="w-full py-2.5 px-4 bg-cream text-text-dark rounded-xl text-sm font-medium hover:bg-cream/70 transition-all border border-border-custom"
            >
              Volver al inicio
            </Link>
          </div>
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
            No pudimos cargar el negocio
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

  // URL del catálogo
  const catalogUrl = tenantSlug
    ? `/${tenantSlug}/catalogo`
    : targetBusiness?.slug
      ? `/${targetBusiness.slug}/catalogo`
      : '/catalogo'

  const handleRedirectToAddProduct = () => {
    navigate(`${catalogUrl}?add=true`)
  }

  const sharePath = tenantSlug
    ? `/${tenantSlug}`
    : targetBusiness?.slug
      ? `/${targetBusiness.slug}`
      : ''
  const shareUrl = sharePath ? toAbsoluteUrl(sharePath) : ''

  const handleShareBusiness = async () => {
    if (!shareUrl) {
      showNotification('⚠️ Este negocio aún no tiene un enlace público')
      return
    }

    const title = targetBusiness?.name || 'CocoteroAI'
    const result = await shareOrCopy({
      title,
      text: `Mira ${title}`,
      url: shareUrl,
    })

    if (result === 'copied') {
      showNotification('✅ Enlace copiado al portapapeles')
    } else if (result === 'prompted') {
      showNotification('Enlace listo para copiar')
    }
  }

  const activeSocialLinks = (targetBusiness?.socialLinks || []).filter(
    (l) => l.url && l.url.trim() !== ''
  )
  const hasSocials = activeSocialLinks.length > 0
  const hasServices = displayItems.length > 0

  return (
    <div
      className="flex-1 flex flex-col items-center pb-14 px-4 transition-all duration-300 min-h-[calc(100vh-65px)]"
      style={{ background: theme.background }}
    >
      {/* Barra superior de bienvenida y acceso rápido para el propietario */}
      {isOwner && (
        <div
          className="w-full max-w-[440px] mt-4 mb-2 p-3.5 rounded-2xl flex items-center justify-between shadow-xs border transition-all"
          style={{
            backgroundColor: `${theme.cardBg}ee`,
            borderColor: theme.borderColor,
            color: theme.textColor,
          }}
        >
          <div className="flex items-center gap-2">
            <span className="text-base">👋</span>
            <div>
              <p className="text-xs font-bold">
                ¡Tu perfil de negocio está activo!
              </p>
              <p className="text-[11px] opacity-75">
                Personaliza tus colores o añade productos
              </p>
            </div>
          </div>
          <Link
            to="/admin"
            className="py-1.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 shadow-xs"
            style={{
              backgroundColor: theme.accent,
              color: '#ffffff',
              borderColor: `${theme.accent}40`,
            }}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Personalizar</span>
          </Link>
        </div>
      )}

      {/* Tarjeta Principal del Negocio (Elements / Card) */}
      <div
        className="rounded-3xl shadow-[0_12px_36px_rgba(0,0,0,0.12)] max-w-[440px] w-full mx-auto border overflow-hidden transition-all duration-300 mt-2"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.borderColor,
          color: theme.textColor,
        }}
      >
        {/* Banner y cabecera de la tarjeta con estilo temático */}
        <ProfileCard business={targetBusiness} />

        {/* Compartir el enlace público del negocio */}
        <div className="px-6 pt-3 flex justify-center">
          <button
            type="button"
            onClick={handleShareBusiness}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: `${theme.accent}12`,
              borderColor: `${theme.accent}40`,
              color: theme.isDark ? '#ffffff' : theme.textColor,
            }}
            title="Compartir el enlace público de este negocio"
          >
            <Share2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            <span>Compartir enlace</span>
          </button>
        </div>

        {/* ========================================================
            SECCIÓN DE REDES SOCIALES
        ======================================================== */}
        <div className="px-6 pt-1 pb-4">
          {hasSocials ? (
            <div>
              <SocialLinks links={targetBusiness?.socialLinks} theme={theme} />

              {/* Botón rápido para el dueño: añadir más redes */}
              {isOwner && !showAddSocial && (
                <div className="text-center mt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddSocial(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold py-1 px-3 rounded-xl transition-all cursor-pointer opacity-90 hover:opacity-100"
                    style={{
                      color: theme.accent,
                      backgroundColor: `${theme.accent}15`,
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir otra red social</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Aviso cuando aún no ha configurado redes */
            <div
              className="my-2 p-4 rounded-2xl border border-dashed text-center"
              style={{
                backgroundColor: `${theme.accent}0d`,
                borderColor: theme.borderColor,
              }}
            >
              <span className="text-2xl block mb-1">🔗</span>
              <p className="text-xs font-bold">
                {isOwner
                  ? 'Aún no has conectado redes sociales'
                  : 'Este negocio aún no tiene redes añadidas'}
              </p>
              <p
                className="text-[11px] mt-0.5 mb-3"
                style={{ color: theme.textLight }}
              >
                {isOwner
                  ? 'Añade tu Instagram, TikTok o WhatsApp para que tus clientes te sigan.'
                  : 'Vuelve pronto para ver sus enlaces oficiales.'}
              </p>

              {isOwner && !showAddSocial && (
                <button
                  type="button"
                  onClick={() => setShowAddSocial(true)}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-white transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir Red Social</span>
                </button>
              )}
            </div>
          )}

          {/* Formulario desplegable para añadir red social */}
          {isOwner && showAddSocial && (
            <form
              onSubmit={handleSaveNewSocial}
              className="mt-3 p-4 rounded-2xl border space-y-3 animate-slide-up"
              style={{
                backgroundColor: `${theme.accent}10`,
                borderColor: theme.borderColor,
              }}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                    <SocialIcon icon={socialPlatform} className="w-full h-full" />
                  </div>
                  Nueva Red Social
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddSocial(false)}
                  className="p-1 rounded-lg opacity-70 hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1 opacity-80">
                  Plataforma
                </label>
                <select
                  value={socialPlatform}
                  onChange={(e) => {
                    const val = e.target.value
                    setSocialPlatform(val)
                    const opt = SOCIAL_OPTIONS.find((o) => o.value === val)
                    setSocialName(opt?.label || val)
                  }}
                  className="w-full py-2 px-3 border rounded-xl text-xs outline-none cursor-pointer"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                >
                  {SOCIAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1 opacity-80">
                  Nombre de etiqueta
                </label>
                <input
                  type="text"
                  value={socialName}
                  onChange={(e) => setSocialName(e.target.value)}
                  placeholder="Ej: Instagram de la pastelería"
                  className="w-full py-2 px-3 border rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1 opacity-80">
                  Enlace o URL de tu perfil
                </label>
                <input
                  type="text"
                  required
                  value={socialUrl}
                  onChange={(e) => setSocialUrl(e.target.value)}
                  placeholder="https://instagram.com/tu_cuenta"
                  className="w-full py-2 px-3 border rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 text-white rounded-xl text-xs font-semibold hover:opacity-95 transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar enlace</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSocial(false)}
                  className="py-2 px-3 border rounded-xl text-xs transition-all cursor-pointer"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                    color: theme.textColor,
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* ========================================================
            SECCIÓN DE CATÁLOGO / BOTÓN DE ELEMENTOS
        ======================================================== */}
        <div className="px-6 pb-6 pt-2">
          {isOwner && !hasServices ? (
            <div
              className="p-4 rounded-2xl border-2 text-center space-y-3"
              style={{
                backgroundColor: `${theme.accent}10`,
                borderColor: `${theme.accent}40`,
              }}
            >
              <div
                className="w-10 h-10 rounded-xl shadow-xs mx-auto flex items-center justify-center text-xl"
                style={{ backgroundColor: theme.cardBg }}
              >
                📦
              </div>
              <div>
                <h4 className="text-sm font-bold">
                  Crea tu Catálogo de Productos
                </h4>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: theme.textLight }}>
                  Añade tus postres, artículos o servicios para que tus clientes puedan pedir directo a tu WhatsApp.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRedirectToAddProduct}
                className="w-full py-3 px-4 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <Plus className="w-4 h-4" />
                <span>Añadir mi primer producto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                className="w-full py-3.5 rounded-2xl text-[14px] sm:text-[15px] font-bold text-white transition-all duration-300 text-center cursor-pointer hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center gap-2 shadow-md"
                style={{ backgroundColor: theme.accent }}
                onClick={() => navigate(catalogUrl)}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Ver catálogo y servicios</span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={handleRedirectToAddProduct}
                  className="w-full py-2.5 border rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: `${theme.accent}12`,
                    borderColor: `${theme.accent}30`,
                    color: theme.isDark ? '#ffffff' : theme.textColor,
                  }}
                >
                  <Plus className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  <span>Añadir nuevo producto al catálogo</span>
                </button>
              )}
            </div>
          )}
        </div>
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
