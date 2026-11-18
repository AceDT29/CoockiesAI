import { useState } from 'react'
import { Palette, Sliders, Check, Sparkles, Layout, ShieldAlert } from 'lucide-react'
import { THEME_TEMPLATES, DEFAULT_THEME } from '../constants/themeTemplates'

export default function ThemeCustomizer({
  value = DEFAULT_THEME,
  onChange,
  businessName = 'Tu Negocio',
  businessLogo = '',
}) {
  const currentTheme = { ...DEFAULT_THEME, ...value }
  const [activeTab, setActiveTab] = useState('templates')

  // Estados locales para personalización individual
  const [customBg1, setCustomBg1] = useState('#fef9f0')
  const [customBg2, setCustomBg2] = useState('#f7ede2')
  const [customNav1, setCustomNav1] = useState('#d4a373')
  const [customNav2, setCustomNav2] = useState('#b8885a')
  const [customCardBg, setCustomCardBg] = useState(currentTheme.cardBg || '#ffffff')
  const [customAccent, setCustomAccent] = useState(currentTheme.accent || '#d4a373')
  const [customIsDark, setCustomIsDark] = useState(currentTheme.isDark || false)

  const handleSelectTemplate = (template) => {
    onChange({
      ...template,
      preset: template.id,
    })
  }

  const handleUpdateCustom = (updates = {}) => {
    const bg1 = updates.bg1 ?? customBg1
    const bg2 = updates.bg2 ?? customBg2
    const nav1 = updates.nav1 ?? customNav1
    const nav2 = updates.nav2 ?? customNav2
    const cardBg = updates.cardBg ?? customCardBg
    const accent = updates.accent ?? customAccent
    const isDark = updates.isDark ?? customIsDark

    const bgGradient = `linear-gradient(180deg, ${bg1} 0%, ${bg2} 100%)`
    const navGradient = `linear-gradient(135deg, ${nav1} 0%, ${nav2} 100%)`

    onChange({
      id: 'custom',
      name: 'Personalizado',
      preset: 'custom',
      background: bgGradient,
      navbar: navGradient,
      cardBg: cardBg,
      accent: accent,
      accentDark: nav2,
      textColor: isDark ? '#f8fafc' : '#2d2013',
      textLight: isDark ? '#94a3b8' : '#8a7a6a',
      borderColor: isDark ? '#334155' : '#e8ddd0',
      isDark: isDark,
    })
  }

  return (
    <div className="space-y-4">
      {/* ========================================================
          VISTA PREVIA EN VIVO DE LOS 3 ELEMENTOS:
          1. NAVBAR  2. MAIN BACKGROUND  3. ELEMENTS / CARDS
      ======================================================== */}
      <div className="overflow-hidden rounded-2xl border border-border-custom bg-card shadow-sm">
        <div className="p-2.5 bg-cream/70 border-b border-border-custom flex items-center justify-between text-xs font-semibold text-text-medium">
          <span className="flex items-center gap-1.5">
            <Layout className="w-3.5 h-3.5 text-primary" />
            Vista previa en tiempo real
          </span>
          <span className="text-[11px] font-normal text-text-light">
            Navbar • Fondo Principal • Tarjeta & Botones
          </span>
        </div>

        {/* 1. Navbar en la vista previa */}
        <div
          className="h-10 px-3 flex items-center justify-between text-white shadow-xs transition-all duration-300"
          style={{ background: currentTheme.navbar }}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold font-pacifico">CookiesAI🍪</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
            Barra Superior (Navbar)
          </span>
        </div>

        {/* 2. Main Background en la vista previa */}
        <div
          className="p-5 transition-all duration-300 flex justify-center items-center relative min-h-[160px]"
          style={{ background: currentTheme.background }}
        >
          <span className="absolute top-2 left-2.5 text-[10px] uppercase font-bold tracking-wider opacity-60" style={{ color: currentTheme.textColor }}>
            Fondo Principal (Main Background)
          </span>

          {/* 3. Card / Elements en la vista previa */}
          <div
            className="w-full max-w-[280px] rounded-2xl p-4 shadow-md border transition-all duration-300"
            style={{
              backgroundColor: currentTheme.cardBg,
              borderColor: currentTheme.borderColor || '#e8ddd0',
              color: currentTheme.textColor,
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-11 h-11 rounded-full border-2 border-white shadow-sm overflow-hidden flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentTheme.accent }}
              >
                {businessLogo ? (
                  <img src={businessLogo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-lg text-white">🏪</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h5 className="text-xs font-bold truncate">
                  {businessName || 'Nombre del Negocio'}
                </h5>
                <p className="text-[10px] opacity-70 truncate">
                  Elementos & Botones configurados
                </p>
              </div>
            </div>

            <button
              type="button"
              className="w-full py-1.5 px-3 rounded-xl text-white text-[11px] font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all"
              style={{ backgroundColor: currentTheme.accent }}
            >
              <span>Botón de Acción</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selector de pestañas: Plantillas vs Personalizar al Momento */}
      <div className="flex bg-cream p-1 rounded-xl border border-border-custom">
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'templates'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Plantillas de Ejemplo</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('custom')
            handleUpdateCustom()
          }}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'custom'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Personalizar al Momento</span>
        </button>
      </div>

      {/* ========================================================
          PESTAÑA 1: PLANTILLAS DE EJEMPLO
      ======================================================== */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {THEME_TEMPLATES.map((tpl) => {
            const isSelected =
              currentTheme.id === tpl.id || currentTheme.preset === tpl.id

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className={`p-2 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col gap-2 relative ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/40 bg-card shadow-sm scale-[1.02]'
                    : 'border-border-custom bg-card hover:border-primary/50 hover:shadow-xs'
                }`}
              >
                {/* Miniatura representativa de los 3 elementos */}
                <div
                  className="w-full h-16 rounded-xl overflow-hidden border border-black/10 flex flex-col shadow-inner relative"
                  style={{ background: tpl.background }}
                >
                  {/* Navbar en la miniatura */}
                  <div
                    className="h-4 w-full shrink-0"
                    style={{ background: tpl.navbar }}
                  />
                  {/* Tarjeta y elemento en la miniatura */}
                  <div className="flex-1 flex items-center justify-center p-1">
                    <div
                      className="w-12 h-6 rounded-md shadow-xs border flex items-center justify-center gap-1 px-1"
                      style={{
                        backgroundColor: tpl.cardBg,
                        borderColor: tpl.borderColor,
                      }}
                    >
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: tpl.accent }}
                      />
                      <div
                        className="w-5 h-1.5 rounded-xs"
                        style={{ backgroundColor: tpl.accent }}
                      />
                    </div>
                  </div>

                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-white text-primary-dark rounded-full p-0.5 shadow-md">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-[11px] font-bold text-text-dark block truncate">
                    {tpl.name}
                  </span>
                  <span className="text-[9px] text-text-light block truncate">
                    {tpl.category}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* ========================================================
          PESTAÑA 2: PERSONALIZAR AL MOMENTO
      ======================================================== */}
      {activeTab === 'custom' && (
        <div className="p-4 bg-cream rounded-2xl border border-border-custom space-y-4 animate-slide-up">
          {/* Elemento 1: Fondo Principal (Main Background) */}
          <div className="space-y-1.5 pb-3 border-b border-border-custom">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-text-dark flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                1. Fondo Principal (Main Background)
              </label>
              <span className="text-[10px] text-text-light">
                Gradiente de la página
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color Superior
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customBg1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg1(val)
                      handleUpdateCustom({ bg1: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customBg1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg1(val)
                      handleUpdateCustom({ bg1: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color Inferior
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customBg2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg2(val)
                      handleUpdateCustom({ bg2: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customBg2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg2(val)
                      handleUpdateCustom({ bg2: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Elemento 2: Navbar / Barra de navegación */}
          <div className="space-y-1.5 pb-3 border-b border-border-custom">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-text-dark flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                2. Barra Superior (Navbar)
              </label>
              <span className="text-[10px] text-text-light">
                Gradiente del encabezado
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color 1
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customNav1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav1(val)
                      handleUpdateCustom({ nav1: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customNav1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav1(val)
                      handleUpdateCustom({ nav1: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color 2
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customNav2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav2(val)
                      handleUpdateCustom({ nav2: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customNav2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav2(val)
                      handleUpdateCustom({ nav2: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Elemento 3: Elements / Cards & Botones */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-text-dark flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                3. Tarjetas & Elementos (Cards & Accent)
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Fondo de tarjetas */}
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Fondo de Tarjetas
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customCardBg}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomCardBg(val)
                      handleUpdateCustom({ cardBg: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customCardBg}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomCardBg(val)
                      handleUpdateCustom({ cardBg: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>

              {/* Color de acento de botones */}
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color de Acento / Botones
                </span>
                <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-xl border border-border-custom">
                  <input
                    type="color"
                    value={customAccent}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomAccent(val)
                      handleUpdateCustom({ accent: val })
                    }}
                    className="w-7 h-7 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customAccent}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomAccent(val)
                      handleUpdateCustom({ accent: val })
                    }}
                    className="text-xs font-mono uppercase bg-transparent text-text-dark outline-none w-16"
                  />
                </div>
              </div>
            </div>

            {/* Alternar modo de texto para contraste */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-card border border-border-custom mt-2">
              <span className="text-xs text-text-dark font-medium">
                Modo de contraste de tarjeta:
              </span>
              <button
                type="button"
                onClick={() => {
                  const newIsDark = !customIsDark
                  setCustomIsDark(newIsDark)
                  handleUpdateCustom({ isDark: newIsDark })
                }}
                className={`py-1 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  customIsDark
                    ? 'bg-slate-900 text-white'
                    : 'bg-cream text-text-dark border border-border-custom'
                }`}
              >
                {customIsDark ? '🌙 Texto Claro (Dark)' : '☀️ Texto Oscuro (Light)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
