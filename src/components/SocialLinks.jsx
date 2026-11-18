import { useData } from '../context/DataContext'

const SOCIAL_ICONS = {
  instagram: '📸',
  tiktok: '🎵',
  facebook: '👥',
  twitter: '🐦',
  youtube: '▶️',
  linkedin: '💼',
  whatsapp: '💬',
  github: '💻',
  twitch: '🎮',
  discord: '🎧',
  telegram: '✈️',
  snapchat: '👻',
  pinterest: '📌',
  reddit: '🔴',
  spotify: '🎶',
  website: '🌐',
}

const SOCIAL_BG = {
  instagram: 'bg-instagram-gradient',
  tiktok: 'bg-tiktok',
  facebook: 'bg-facebook',
  twitter: 'bg-twitter',
  youtube: 'bg-youtube',
  linkedin: 'bg-linkedin',
  whatsapp: 'bg-whatsapp',
  github: 'bg-github',
  twitch: 'bg-twitch',
  discord: 'bg-discord',
  telegram: 'bg-telegram',
  snapchat: 'bg-snapchat text-black',
  pinterest: 'bg-pinterest',
  reddit: 'bg-reddit',
  spotify: 'bg-spotify',
  website: 'bg-primary',
}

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
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg text-white shrink-0 shadow-xs ${
                SOCIAL_BG[link.icon] || 'bg-primary'
              }`}
            >
              {SOCIAL_ICONS[link.icon] || '🔗'}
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
