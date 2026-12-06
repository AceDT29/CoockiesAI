import { useState } from 'react'
import {
  Check,
  Layout,
  LayoutGrid,
  Lightbulb,
  Link2,
  Moon,
  Palette,
  Sliders,
  Square,
  Store,
  Sun,
  Type,
} from 'lucide-react'
import { THEME_TEMPLATES, DEFAULT_THEME } from '../constants/themeTemplates'
import {
  CATALOG_LAYOUTS,
  getCatalogLayout,
} from '../constants/catalogLayouts'
import {
  CORNER_STYLES,
  DEFAULT_CORNER_STYLE,
  getCornerStyle,
} from '../constants/cornerStyles'
import FontPicker from './FontPicker'
import { DEFAULT_HEADING_FONT } from '../constants/fonts'

const HEX_COLOR_PATTERN = /#[0-9a-fA-F]{6}/g

/**
 * Extrae los dos primeros colores HEX de un gradiente. Si el tema actual no
 * usa gradiente (o le falta un extremo), usa los valores de respaldo.
 */
function readGradientColors(value, fallback) {
  const matches = String(value || '').match(HEX_COLOR_PATTERN) || []
  return [
    matches[0] || fallback[0],
    matches[1] || matches[0] || fallback[1],
  ]
}

function CatalogLayoutPreview({
  layoutId,
  theme,
  cornerStyle = DEFAULT_CORNER_STYLE,
}) {
  const accent = theme.accent || '#d9603b'
  const gradient =
    theme.navbar ||
    'linear-gradient(135deg, #f9ba48 0%, #ed6e4e 55%, #d54039 100%)'
  const softLine = `${theme.textColor || '#3b2418'}24`
  const isRounded = cornerStyle === 'rounded'
  const radius = isRounded ? 6 : 0

  if (layoutId === 'gallery') {
    return (
      <div className="grid h-[72px] grid-cols-3 grid-rows-2 gap-1">
        <span
          className="col-span-2 row-span-2 shadow-inner"
          style={{
            background: gradient,
            ...(isRounded
              ? { borderRadius: radius }
              : {
                  clipPath:
                    'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)',
                }),
          }}
        />
        <span
          style={{
            background: `${accent}78`,
            ...(isRounded
              ? { borderRadius: radius }
              : {
                  clipPath:
                    'polygon(0 0, 100% 0, 100% 100%, 8px 100%)',
                }),
          }}
        />
        <span style={{ background: `${accent}40`, borderRadius: radius }} />
      </div>
    )
  }

  if (layoutId === 'list') {
    return (
      <div className="flex h-[72px] flex-col justify-center gap-1.5">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex items-center gap-1.5 border border-black/5 bg-white/60 p-1"
            style={{ borderRadius: radius }}
          >
            <span
              className="h-4 w-6 shrink-0"
              style={{
                background: row === 0 ? gradient : `${accent}60`,
                borderRadius: isRounded ? 3 : 0,
              }}
            />
            <span
              className="h-1.5 flex-1"
              style={{
                background: softLine,
                borderRadius: isRounded ? 999 : 0,
              }}
            />
            <span
              className="h-1.5 w-4"
              style={{
                background: `${accent}90`,
                borderRadius: isRounded ? 999 : 0,
              }}
            />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid h-[72px] grid-cols-4 grid-rows-2 gap-1">
      {Array.from({ length: 8 }).map((_, index) => (
        <span
          key={index}
          style={{
            background:
              index === 0
                ? gradient
                : index % 3 === 0
                  ? `${accent}70`
                  : `${accent}38`,
            borderRadius: radius,
          }}
        />
      ))}
    </div>
  )
}

export default function ThemeCustomizer({
  value = DEFAULT_THEME,
  onChange,
  businessName = 'Tu Negocio',
  businessLogo = '',
}) {
  const currentTheme = { ...DEFAULT_THEME, ...value }
  const [activeTab, setActiveTab] = useState('templates')

  // Estados locales para personalización individual
  const [customBg1, setCustomBg1] = useState('#fff7ec')
  const [customBg2, setCustomBg2] = useState('#f9d3b0')
  const [customNav1, setCustomNav1] = useState('#f9ba48')
  const [customNav2, setCustomNav2] = useState('#d54039')
  const [customCardBg, setCustomCardBg] = useState(currentTheme.cardBg || '#fffaf3')
  const [customAccent, setCustomAccent] = useState(currentTheme.accent || '#d9603b')
  const [customText, setCustomText] = useState(currentTheme.textColor || '#3b2418')
  const [customTextLight, setCustomTextLight] = useState(
    currentTheme.textLight || '#8a6a55'
  )
  const [customIsDark, setCustomIsDark] = useState(currentTheme.isDark || false)

  /**
   * Copia los colores del tema vigente a los controles. Así, al abrir la
   * pestaña después de elegir una plantilla, los selectores muestran los
   * colores reales en lugar de sobrescribir la plantilla con valores fijos.
   */
  const syncCustomFromTheme = (theme) => {
    const [bg1, bg2] = readGradientColors(theme.background, ['#fff7ec', '#f9d3b0'])
    const [nav1, nav2] = readGradientColors(theme.navbar, ['#f9ba48', '#d54039'])

    setCustomBg1(bg1)
    setCustomBg2(bg2)
    setCustomNav1(nav1)
    setCustomNav2(nav2)
    setCustomCardBg(theme.cardBg || '#fffaf3')
    setCustomAccent(theme.accent || '#d9603b')
    setCustomText(theme.textColor || '#3b2418')
    setCustomTextLight(theme.textLight || '#8a6a55')
    setCustomIsDark(Boolean(theme.isDark))
  }

  const handleSelectTemplate = (template) => {
    onChange({
      ...template,
      customStyles: currentTheme.customStyles,
      preset: template.id,
      fontHeading: template.fontHeading || currentTheme.fontHeading || DEFAULT_HEADING_FONT,
      fontHeadingId: template.fontHeadingId || currentTheme.fontHeadingId || 'poppins',
    })
  }

  const handleUpdateCustom = (updates = {}) => {
    const bg1 = updates.bg1 ?? customBg1
    const bg2 = updates.bg2 ?? customBg2
    const nav1 = updates.nav1 ?? customNav1
    const nav2 = updates.nav2 ?? customNav2
    const cardBg = updates.cardBg ?? customCardBg
    const accent = updates.accent ?? customAccent
    const textColor = updates.text ?? customText
    const textLight = updates.textLight ?? customTextLight
    const isDark = updates.isDark ?? customIsDark

    const bgGradient = `linear-gradient(180deg, ${bg1} 0%, ${bg2} 100%)`
    const navGradient = `linear-gradient(135deg, ${nav1} 0%, ${nav2} 100%)`

    onChange({
      ...currentTheme,
      id: 'custom',
      name: 'Personalizado',
      preset: 'custom',
      background: bgGradient,
      navbar: navGradient,
      cardBg: cardBg,
      accent: accent,
      accentDark: nav2,
      textColor,
      textLight,
      borderColor: isDark ? '#334155' : '#f2d3b6',
      isDark: isDark,
    })
  }

  const handleFontChange = ({ fontHeading, fontHeadingId }) => {
    onChange({
      ...currentTheme,
      fontHeading,
      fontHeadingId,
    })
  }

  const handleSelectCatalogLayout = (layoutId) => {
    onChange({
      ...currentTheme,
      customStyles: {
        ...(currentTheme.customStyles || {}),
        catalogLayout: layoutId,
      },
    })
  }

  const handleSelectCornerStyle = (cornerStyleId) => {
    onChange({
      ...currentTheme,
      customStyles: {
        ...(currentTheme.customStyles || {}),
        cornerStyle: cornerStyleId,
      },
    })
  }

  const selectedCatalogLayout = getCatalogLayout(currentTheme)
  const selectedCornerStyle = getCornerStyle(currentTheme)

  return (
    <div className="space-y-4">
      {/* ========================================================
          VISTA PREVIA EN VIVO DE LOS ELEMENTOS:
          1. NAVBAR  2. MAIN BACKGROUND  3. ELEMENTS / CARDS CON TIPOGRAFÍA
      ======================================================== */}
      <div className="overflow-hidden rounded-2xl border border-border-custom bg-card shadow-sm">
        <div className="p-2.5 bg-cream/70 border-b border-border-custom flex items-center justify-between text-xs font-semibold text-text-medium" data-tour="studio-preview">
          <span className="flex items-center gap-1.5">
            <Layout className="w-3.5 h-3.5 text-primary" />
            Vista previa en tiempo real
          </span>
          <span className="text-[11px] font-normal text-text-light truncate">
            Fuente de título: <strong className="text-text-dark">{currentTheme.fontHeadingId || 'poppins'}</strong>
          </span>
        </div>

        {/* 1. Navbar en la vista previa */}
        <div
          className="h-10 px-3 flex items-center justify-between text-white shadow-xs transition-all duration-300"
          style={{ background: currentTheme.navbar }}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold font-pacifico">CocoteroAI</span>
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
          <span
            className="absolute top-2 left-2.5 text-[10px] uppercase font-bold tracking-wider opacity-60"
            style={{ color: currentTheme.textColor }}
          >
            Fondo Principal (Main Background)
          </span>

          {/* 3. Card / Elements en la vista previa */}
          <div
            className="w-full max-w-[290px] rounded-2xl p-4 shadow-md border transition-all duration-300"
            style={{
              backgroundColor: currentTheme.cardBg,
              borderColor: currentTheme.borderColor || '#e8ddd0',
              color: currentTheme.textColor,
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-full border-2 border-white shadow-sm overflow-hidden flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentTheme.accent }}
              >
                {businessLogo ? (
                  <img src={businessLogo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Store className="h-5 w-5 text-white" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                {/* Título renderizado con la fuente elegida por el negocio */}
                <h5
                  className="text-base font-bold truncate leading-tight"
                  style={{ fontFamily: currentTheme.fontHeading }}
                >
                  {businessName || 'Nombre del Negocio'}
                </h5>
                {/* Párrafo renderizado con la fuente legible estándar */}
                <p
                  className="text-[10px] opacity-75 truncate mt-0.5"
                  style={{ fontFamily: currentTheme.fontBody }}
                >
                  Texto de lectura optimizado y limpio
                </p>
              </div>
            </div>

            {/* Botón de Red Social de ejemplo con el color principal */}
            <div
              className="w-full py-1.5 px-2.5 rounded-xl text-white text-[10px] font-semibold shadow-xs flex items-center justify-between mb-2 opacity-95"
              style={{
                backgroundColor: currentTheme.accent,
                fontFamily: currentTheme.fontBody,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-4 w-4 items-center justify-center rounded-md bg-white text-primary-dark shadow-2xs">
                  <Link2 className="h-2.5 w-2.5" />
                </span>
                <span>Mi Red Social</span>
              </div>
              <span className="text-white/70">→</span>
            </div>

            <button
              type="button"
              className="w-full py-1.5 px-3 rounded-xl text-white text-[11px] font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all"
              style={{
                backgroundColor: currentTheme.accent,
                fontFamily: currentTheme.fontBody,
              }}
            >
              <span>Botón de Catálogo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selector de pestañas.
          En móvil usa una cuadrícula 2x2 para que las cuatro opciones queden
          visibles y con un área táctil cómoda; desde tablet vuelve a una fila. */}
      <div
        role="tablist"
        aria-label="Secciones de personalización"
        className="grid grid-cols-2 gap-1 rounded-xl border border-border-custom bg-cream p-1 sm:flex sm:flex-wrap"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'templates'}
          data-tour="tab-templates"
          onClick={() => setActiveTab('templates')}
          className={`w-full sm:flex-1 sm:min-w-[100px] min-h-9 py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'templates'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Plantillas</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'custom'}
          data-tour="tab-colors"
          onClick={() => {
            if (activeTab !== 'custom') syncCustomFromTheme(currentTheme)
            setActiveTab('custom')
          }}
          className={`w-full sm:flex-1 sm:min-w-[100px] min-h-9 py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'custom'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Colores & Fondo</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fonts'}
          data-tour="tab-fonts"
          onClick={() => setActiveTab('fonts')}
          className={`w-full sm:flex-1 sm:min-w-[100px] min-h-9 py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'fonts'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <Type className="w-3.5 h-3.5" />
          <span>Tipografías</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'catalog'}
          data-tour="tab-catalog"
          onClick={() => setActiveTab('catalog')}
          className={`w-full sm:flex-1 sm:min-w-[100px] min-h-9 py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-card text-primary-dark shadow-xs'
              : 'text-text-medium hover:text-text-dark'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Catálogo</span>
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
                {/* Miniatura representativa */}
                <div
                  className="w-full h-16 rounded-xl overflow-hidden border border-black/10 flex flex-col shadow-inner relative"
                  style={{ background: tpl.background }}
                >
                  <div
                    className="h-4 w-full shrink-0"
                    style={{ background: tpl.navbar }}
                  />
                  <div className="flex-1 flex items-center justify-center p-1">
                    <div
                      className="w-14 h-6 rounded-md shadow-xs border flex items-center justify-center px-1"
                      style={{
                        backgroundColor: tpl.cardBg,
                        borderColor: tpl.borderColor,
                      }}
                    >
                      <span
                        className="text-[9px] font-bold truncate"
                        style={{
                          fontFamily: tpl.fontHeading,
                          color: tpl.textColor,
                        }}
                      >
                        Aa Marca
                      </span>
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
          PESTAÑA 2: PERSONALIZAR COLORES & FONDO AL MOMENTO
      ======================================================== */}
      {activeTab === 'custom' && (
        <div className="p-4 bg-cream rounded-2xl border border-border-custom space-y-4 animate-slide-up">
          <div className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/5 p-2.5 text-[11px] leading-relaxed text-text-medium">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              <strong className="text-text-dark">Consejo:</strong> copia un
              código HEX (por ejemplo <span className="font-mono">#D4A373</span>)
              de cualquier web, app o paleta y pégalo en estos campos. Si usas
              un fondo oscuro, mantén las letras en tonos claros para que todo
              se lea bien.
            </span>
          </div>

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
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customBg1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg1(val)
                      handleUpdateCustom({ bg1: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customBg1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg1(val)
                      handleUpdateCustom({ bg1: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color Inferior
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customBg2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg2(val)
                      handleUpdateCustom({ bg2: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customBg2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomBg2(val)
                      handleUpdateCustom({ bg2: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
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
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customNav1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav1(val)
                      handleUpdateCustom({ nav1: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customNav1}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav1(val)
                      handleUpdateCustom({ nav1: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color 2
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customNav2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav2(val)
                      handleUpdateCustom({ nav2: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customNav2}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomNav2(val)
                      handleUpdateCustom({ nav2: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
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
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Fondo de Tarjetas
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customCardBg}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomCardBg(val)
                      handleUpdateCustom({ cardBg: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customCardBg}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomCardBg(val)
                      handleUpdateCustom({ cardBg: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Color de Acento / Botones
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customAccent}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomAccent(val)
                      handleUpdateCustom({ accent: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customAccent}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomAccent(val)
                      handleUpdateCustom({ accent: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-2 flex flex-col gap-2 rounded-xl border border-border-custom bg-card p-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-text-dark">
                Modo de contraste de tarjeta:
              </span>
              <button
                type="button"
                onClick={() => {
                  const newIsDark = !customIsDark
                  const nextText = newIsDark ? '#f8fafc' : '#3b2418'
                  const nextTextLight = newIsDark ? '#cbd5e1' : '#8a6a55'
                  setCustomIsDark(newIsDark)
                  setCustomText(nextText)
                  setCustomTextLight(nextTextLight)
                  handleUpdateCustom({
                    isDark: newIsDark,
                    text: nextText,
                    textLight: nextTextLight,
                  })
                }}
                className={`inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:w-auto ${
                  customIsDark
                    ? 'bg-slate-900 text-white'
                    : 'border border-border-custom bg-cream text-text-dark'
                }`}
              >
                {customIsDark ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5" />
                )}
                <span>
                  {customIsDark ? 'Texto Claro (Dark)' : 'Texto Oscuro (Light)'}
                </span>
              </button>
            </div>
          </div>

          {/* Elemento 4: Color del texto de las tarjetas */}
          <div className="space-y-1.5 pt-3 border-t border-border-custom">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-text-dark flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                4. Texto de Tarjetas
              </label>
              <span className="text-[10px] text-text-light">
                Usa tonos claros sobre fondos oscuros
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Texto Principal
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customText}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomText(val)
                      handleUpdateCustom({ text: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomText(val)
                      handleUpdateCustom({ text: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-medium block mb-1">
                  Texto Secundario
                </span>
                <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-border-custom bg-card p-1.5">
                  <input
                    type="color"
                    value={customTextLight}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomTextLight(val)
                      handleUpdateCustom({ textLight: val })
                    }}
                    className="w-8 h-8 shrink-0 rounded-lg border-none cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={customTextLight}
                    onChange={(e) => {
                      const val = e.target.value
                      setCustomTextLight(val)
                      handleUpdateCustom({ textLight: val })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-text-dark outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PESTAÑA 3: PERSONALIZADOR DE TIPOGRAFÍAS DE TÍTULOS (H1/H2)
      ======================================================== */}
      {activeTab === 'fonts' && (
        <div className="p-4 bg-cream rounded-2xl border border-border-custom space-y-3 animate-slide-up">
          <FontPicker
            selectedFontId={currentTheme.fontHeadingId || 'poppins'}
            selectedFontFamily={currentTheme.fontHeading || DEFAULT_HEADING_FONT}
            onChange={handleFontChange}
            sampleText={businessName || 'Cookies & Delicias'}
          />
        </div>
      )}

      {/* ========================================================
          PESTAÑA 4: ESTILO DE PRESENTACIÓN DEL CATÁLOGO
      ======================================================== */}
      {activeTab === 'catalog' && (
        <div className="p-4 bg-cream rounded-2xl border border-border-custom space-y-3 animate-slide-up">
          <div>
            <p className="text-xs font-bold text-text-dark flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 text-primary" />
              Cómo se muestran tus productos
            </p>
            <p className="text-[11px] text-text-light mt-0.5">
              Este será el estilo predeterminado de tu catálogo. Tus clientes
              también podrán cambiarlo mientras lo exploran.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {CATALOG_LAYOUTS.map((layout) => {
              const isSelected = selectedCatalogLayout === layout.id

              return (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => handleSelectCatalogLayout(layout.id)}
                  className={`relative p-2 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/40 bg-card shadow-sm scale-[1.02]'
                      : 'border-border-custom bg-card hover:border-primary/50 hover:shadow-xs'
                  }`}
                >
                  <div
                    className="w-full rounded-xl overflow-hidden border border-black/5 p-1.5"
                    style={{
                      background: currentTheme.background,
                    }}
                  >
                    <CatalogLayoutPreview
                      layoutId={layout.id}
                      theme={currentTheme}
                      cornerStyle={selectedCornerStyle}
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-text-dark block">
                      {layout.name}
                    </span>
                    <span className="text-[9px] text-text-light leading-snug block">
                      {layout.description}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute top-2 right-2 bg-white text-primary-dark rounded-full p-0.5 shadow-md">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          <div className="pt-3 border-t border-border-custom space-y-2">
            <div>
              <p className="text-xs font-bold text-text-dark flex items-center gap-1.5">
                <Square className="w-3.5 h-3.5 text-primary" />
                Estilo de bordes
              </p>
              <p className="text-[11px] text-text-light mt-0.5">
                Elige si las tarjetas, botones y controles del catálogo se ven
                totalmente rectos o con esquinas suaves.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {CORNER_STYLES.map((style) => {
                const isSelected = selectedCornerStyle === style.id
                const isRounded = style.id === 'rounded'

                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => handleSelectCornerStyle(style.id)}
                    className={`relative p-2 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/40 bg-card shadow-sm scale-[1.02]'
                        : 'border-border-custom bg-card hover:border-primary/50 hover:shadow-xs'
                    }`}
                  >
                    <div
                      className="flex h-16 w-full items-center justify-center overflow-hidden border border-black/5 p-2"
                      style={{ background: currentTheme.background }}
                    >
                      <div
                        className="w-full max-w-[96px] overflow-hidden border p-1.5"
                        style={{
                          backgroundColor: currentTheme.cardBg,
                          borderColor: currentTheme.borderColor || '#e8ddd0',
                          borderRadius: isRounded ? 10 : 0,
                        }}
                      >
                        <div
                          className="h-4 w-full"
                          style={{
                            background: currentTheme.navbar,
                            borderRadius: isRounded ? 5 : 0,
                          }}
                        />
                        <div
                          className="mt-1.5 h-1.5 w-3/4"
                          style={{
                            backgroundColor: `${currentTheme.textColor || '#3b2418'}33`,
                            borderRadius: isRounded ? 999 : 0,
                          }}
                        />
                        <div
                          className="mt-1 h-1 w-1/2"
                          style={{
                            backgroundColor: `${currentTheme.textColor || '#3b2418'}22`,
                            borderRadius: isRounded ? 999 : 0,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-text-dark block">
                        {style.name}
                      </span>
                      <span className="text-[9px] text-text-light leading-snug block">
                        {style.description}
                      </span>
                    </div>

                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-white text-primary-dark rounded-full p-0.5 shadow-md">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
