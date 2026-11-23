import { useData } from '../context/DataContext'
import { SocialIcon } from '../constants/socialIcons'

export default function SocialLinks({ links, theme }) {
  const { data } = useData()

  const activeLinks = (links || data.socialLinks || []).filter(
    (l) => l.url && l.url.trim() !== ''
  )

  if (!activeLinks.length) return null

  const cardStyle = theme
    ? {
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor || '#e8ddd0',
        color: theme.textColor,
      }
    : undefined

  return (
    <div className="w-full max-w-[380px] mx-auto px-6 pt-2 pb-6">
      <p
        className="text-[12px] font-semibold text-center mb-3 opacity-80"
        style={{ color: theme?.textLight || undefined }}
      >
        Enlaces y Contacto
      </p>
      <div className="flex flex-col gap-2.5">
        {activeLinks.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            style={cardStyle}
            className="flex items-center gap-3.5 px-4 py-3 bg-card border-[1.5px] border-border-custom rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg"
          >
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-cream/70 border border-border-custom/50 shadow-xs overflow-hidden p-1.5">
              <SocialIcon icon={link.icon} className="w-full h-full" alt={link.name} />
            </span>
            <span
              className="text-sm font-semibold truncate"
              style={{ color: theme?.textColor }}
            >
              {link.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
