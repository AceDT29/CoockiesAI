import { useData } from '../context/DataContext'
import { SocialIcon } from '../constants/socialIcons'

export default function SocialLinks({ links, theme }) {
  const { data } = useData()

  const activeLinks = (links || data.socialLinks || []).filter(
    (l) => l.url && l.url.trim() !== ''
  )

  if (!activeLinks.length) return null

  // Usamos el color de acento principal configurado por el negocio en la paleta
  const bg = theme?.accent || '#d4a373'
  const textColor = '#ffffff'

  return (
    <div className="w-full max-w-95 mx-auto px-6 pt-2 pb-6">
      <h2
        className="text-[12px] font-semibold text-center mb-3 opacity-80"
        style={{ color: theme?.textLight || undefined }}
      >
        Mis redes
      </h2>
      <div className="flex flex-col gap-2.5">
        {activeLinks.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: bg,
              color: textColor,
              fontFamily: theme?.fontBody,
            }}
            className="flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 shadow-lg border border-white/20"
          >
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-white shadow-xs overflow-hidden p-1.5">
              <SocialIcon icon={link.icon} className="w-full h-full" alt={link.name} />
            </span>
            <span className="text-sm font-semibold truncate flex-1">
              {link.name}
            </span>
            <span className="text-white/70 text-sm font-medium">→</span>
          </a>
        ))}
      </div>
    </div>
  )
}
