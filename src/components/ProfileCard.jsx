import { useData } from '../context/DataContext'
import { normalizeTheme } from '../constants/themeTemplates'
import { Tag } from 'lucide-react'

export default function ProfileCard({ business }) {
  const { data } = useData()

  const name = business?.name || data.profile.name
  const photo = business?.photo || data.profile.photo
  const tagline = business?.tagline || ''
  const category = business?.category || ''

  const theme = normalizeTheme(business)

  return (
    <div className="relative">
      {/* Banner decorativo del perfil */}
      <div
        className="h-28 w-full transition-all duration-300 relative border-b"
        style={{
          background: theme.navbar,
          borderColor: theme.borderColor,
        }}
      />

      {/* Contenido del perfil */}
      <div className="flex flex-col items-center -mt-14 px-6 pb-4 text-center">
        {/* Avatar o logo con borde definido */}
        <div
          className="w-[124px] h-[124px] z-10 rounded-full overflow-hidden border-4 shadow-lg mb-3 flex items-center justify-center shrink-0"
          style={{
            borderColor: theme.cardBg,
            backgroundColor: theme.cardBg,
          }}
        >
          {photo ? (
            <img src={photo} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-5xl select-none">🏪</span>
          )}
        </div>

        {/* Categoría si existe */}
        {category && (
          <span
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold border mb-2"
            style={{
              backgroundColor: `${theme.accent}20`,
              color: theme.isDark ? '#ffffff' : theme.textColor,
              borderColor: `${theme.accent}40`,
              fontFamily: theme.fontBody,
            }}
          >
            <Tag className="w-3 h-3" />
            {category}
          </span>
        )}

        {/* Nombre del negocio con la fuente de marca elegida */}
        <h2
          className="text-2xl sm:text-3xl font-bold transition-colors leading-tight"
          style={{
            fontFamily: theme.fontHeading,
            color: theme.textColor,
          }}
        >
          {name}
        </h2>

        {/* Eslogan o descripción corta con fuente legible para párrafos */}
        {tagline && (
          <p
            className="text-xs mt-1.5 max-w-[320px] mx-auto leading-relaxed transition-colors"
            style={{
              fontFamily: theme.fontBody,
              color: theme.textLight,
            }}
          >
            {tagline}
          </p>
        )}
      </div>
    </div>
  )
}
