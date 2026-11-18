import { useState } from 'react'
import {
  AVAILABLE_FONTS,
  FONT_CATEGORIES,
  DEFAULT_HEADING_FONT,
} from '../constants/fonts'
import { Check, Info, Sparkles } from 'lucide-react'

export default function FontPicker({
  selectedFontId = 'poppins',
  selectedFontFamily = DEFAULT_HEADING_FONT,
  onChange,
  sampleText = 'Cookies & Delicias',
}) {
  const [activeCategory, setActiveCategory] = useState('all')

  const filteredFonts = AVAILABLE_FONTS.filter((font) => {
    if (activeCategory === 'all') return true
    return font.category === activeCategory
  })

  const handleSelectFont = (font) => {
    onChange({
      fontHeading: font.fontFamily,
      fontHeadingId: font.id,
    })
  }

  return (
    <div className="space-y-3.5">
      {/* Caja informativa con contraste nítido y texto oscuro legible */}
      <div className="p-3.5 bg-card border border-primary/30 rounded-2xl flex items-start gap-2.5 text-xs text-text-dark shadow-xs">
        <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-text-dark">Personalización tipográfica: </span>
          <span className="text-text-medium">
            La fuente que elijas se aplicará a la identidad de tu marca:{' '}
          </span>
          <span className="font-semibold text-text-dark">
            nombre de tu negocio, títulos, precios y descripciones
          </span>{' '}
          <span className="text-text-medium">
            de todos tus productos y servicios en el catálogo.
          </span>
        </div>
      </div>

      {/* Selector de categorías */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {FONT_CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`py-1.5 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-card text-text-medium border border-border-custom hover:bg-cream'
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      {/* Cuadrícula de fuentes disponibles (24 fuentes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
        {filteredFonts.map((font) => {
          const isSelected =
            selectedFontId === font.id || selectedFontFamily === font.fontFamily

          return (
            <button
              key={font.id}
              type="button"
              onClick={() => handleSelectFont(font)}
              className={`p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-1.5 relative ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/40 bg-primary/5 shadow-xs'
                  : 'border-border-custom bg-card hover:border-primary/40 hover:bg-cream/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-text-dark opacity-75">
                  {font.name}
                </span>
                {isSelected && (
                  <span className="bg-primary text-white rounded-full p-0.5 shadow-xs">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Muestra real con la tipografía */}
              <div
                className="text-lg py-1 truncate text-text-dark"
                style={{ fontFamily: font.fontFamily }}
              >
                {sampleText || font.name}
              </div>

              <span className="text-[10px] text-text-light truncate">
                {font.description}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
