import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import heroImg from '../assets/hero.png'

export default function WelcomePage() {
  const navigate = useNavigate()
  const [showNotice, setShowNotice] = useState(false)

  return (
    <div className="flex-1 flex flex-col items-center justify-center pb-10 px-4">
      <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] max-w-[440px] w-[calc(100%-16px)] sm:w-full mt-6 mx-auto border border-border-custom overflow-hidden transition-all duration-300">
        {/* Banner decorativo superior */}
        <div className="h-20 bg-gradient-to-r from-primary-light/40 via-primary/30 to-primary-dark/40 border-b border-border-custom relative" />

        {/* Sección de perfil / marca de CookiesAI */}
        <div className="flex flex-col items-center -mt-12 px-6 pb-2 text-center">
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
            ✨ Plataforma Multi-tenant
          </span>

          <h1 className="font-pacifico text-3xl text-text-dark tracking-wide">
            CookiesAI<span className="not-italic text-2xl ml-1">🍪</span>
          </h1>
        </div>

        {/* Breve descripción del servicio solicitada */}
        <div className="px-6 py-4 text-center">
          <p className="text-[17px] font-semibold text-text-dark leading-snug mb-2">
            Conecta, Comparte y afianza a tus clientes.
          </p>
          <p className="text-[14px] text-text-medium leading-relaxed">
            Con <span className="font-semibold text-primary-dark">CookiesAI</span> lleva tu emprendimiento al siguiente nivel.
          </p>
        </div>

        {/* Mini características / badges de valor */}
        <div className="px-6 pb-4">
          <div className="grid grid-cols-3 gap-2 text-center text-xs text-text-medium py-3 border-y border-border-custom/60 bg-cream/50 rounded-xl">
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">🔗</span>
              <span className="font-medium">Tu propio enlace</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">📋</span>
              <span className="font-medium">Catálogo interactivo</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg">💬</span>
              <span className="font-medium">Pedidos directos</span>
            </div>
          </div>
        </div>

        {/* Acciones principales adaptadas al diseño del feed */}
        <div className="p-6 pt-2 flex flex-col gap-3">
          {/* Botón de registro de negocio (sin funcionalidad aún) */}
          <button
            type="button"
            onClick={() => setShowNotice(true)}
            className="w-full py-3.5 px-5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl text-[15px] font-semibold shadow-[0_4px_16px_rgba(180,150,100,0.25)] hover:shadow-[0_8px_24px_rgba(180,150,100,0.35)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 active:translate-y-0"
          >
            <span>🏪 Registrar mi negocio</span>
            <span className="text-[11px] bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">
              Próximamente
            </span>
          </button>

          {/* Aviso informativo temporal al hacer clic */}
          {showNotice && (
            <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/25 text-xs text-text-medium text-center animate-slide-up flex flex-col gap-1">
              <span className="font-semibold text-primary-dark">🚀 Módulo en preparación</span>
              <span>
                El registro multi-tenant estará habilitado próximamente para permitir registrar y personalizar nuevos negocios.
              </span>
            </div>
          )}

          {/* Botón para explorar el feed de demostración existente */}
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
