import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import heroImg from '../assets/hero.png'
import { Store, ArrowRight, Sparkles, LogIn } from 'lucide-react'

export default function WelcomePage() {
  const navigate = useNavigate()
  const { user, business, accountStatus, initializing } = useAuth()

  // Si existe una sesión, llevar al usuario a su panel o a la vista de espera.
  useEffect(() => {
    if (initializing || !user) return

    if (accountStatus === 'active' || accountStatus === 'trial') {
      navigate(business?.slug ? `/${business.slug}` : '/admin', {
        replace: true,
      })
      return
    }

    navigate('/pendiente', { replace: true })
  }, [initializing, user, business, accountStatus, navigate])

  const navbar =
    business?.theme?.navbar ||
    business?.gradient ||
    'linear-gradient(135deg, #d4a373 0%, #b8885a 100%)'

  return (
    <div className="flex-1 flex flex-col items-center justify-center pb-10 px-4">
      <div className="bg-card rounded-3xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] max-w-[460px] w-full mt-6 mx-auto border border-border-custom overflow-hidden transition-all duration-300">
        {/* Banner decorativo superior con el gradiente característico */}
        <div
          className="h-24 relative border-b border-border-custom transition-all duration-300"
          style={{
            background: navbar,
          }}
        />

        {/* Sección de perfil / marca de CookiesAI */}
        <div className="flex flex-col items-center -mt-14 px-6 pb-2 text-center">
          <div className="w-[124px] h-[124px] rounded-full overflow-hidden border-4 border-card shadow-[0_6px_20px_rgba(180,150,100,0.25)] mb-3 bg-cream flex items-center justify-center">
            {heroImg ? (
              <img
                src={heroImg}
                alt="CookiesAI"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-6xl select-none">🍪</span>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/15 text-primary-dark border border-primary/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Plataforma Multi-tenant para Negocios
          </span>

          <h1 className="font-pacifico text-3xl sm:text-4xl text-text-dark tracking-wide">
            CookiesAI<span className="not-italic text-2xl ml-1">🍪</span>
          </h1>
        </div>

        {/* Breve descripción del servicio */}
        <div className="px-6 py-4 text-center">
          <p className="text-[17px] font-semibold text-text-dark leading-snug mb-2">
            Conecta, Comparte y afianza a tus clientes.
          </p>
          <p className="text-[14px] text-text-medium leading-relaxed">
            Con{' '}
            <span className="font-semibold text-primary-dark">CookiesAI</span>{' '}
            lleva tu emprendimiento al siguiente nivel con tu catálogo interactivo
            y pedidos a WhatsApp.
          </p>
        </div>

        {/* Mini características / badges de valor */}
        <div className="px-6 pb-4">
          <div className="grid grid-cols-3 gap-2 text-center text-xs text-text-medium py-3 border-y border-border-custom/60 bg-cream/50 rounded-2xl">
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">🔗</span>
              <span className="font-medium">Tu propio enlace</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">📋</span>
              <span className="font-medium">Catálogo dinámico</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">💬</span>
              <span className="font-medium">Pedidos directos</span>
            </div>
          </div>
        </div>

        {/* Acciones principales */}
        <div className="p-6 pt-2 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="w-full py-3.5 px-5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl text-[15px] font-semibold shadow-[0_4px_16px_rgba(180,150,100,0.25)] hover:shadow-[0_8px_24px_rgba(180,150,100,0.35)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
          >
            <Store className="w-4 h-4" />
            <span>Registrar mi negocio</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full py-3 px-5 bg-cream/70 border border-border-custom rounded-2xl text-[14px] font-medium text-text-dark hover:bg-cream hover:border-primary/50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-primary-dark" />
            <span>Ya tengo cuenta / Iniciar sesión</span>
          </button>

          {/* Botón para explorar el feed de demostración */}
          <button
            type="button"
            onClick={() => navigate('/feed')}
            className="w-full py-3 px-5 bg-card border-2 border-border-custom rounded-2xl text-[14px] font-medium text-text-dark transition-all duration-300 text-center cursor-pointer hover:bg-primary hover:text-white hover:border-primary hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(180,150,100,0.2)] flex items-center justify-center gap-2"
          >
            👀 Explorar feed de ejemplo (Demo)
          </button>
        </div>
      </div>
    </div>
  )
}
