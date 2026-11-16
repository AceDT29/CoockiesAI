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

export default function SocialLinks() {
  const { data } = useData()

  if (!data.socialLinks.length) return null

  return (
    <div className="w-full max-w-[380px] mx-auto px-6 pt-2 pb-6">
      <p className="text-[15px] font-normal text-text-light text-center mb-4">Mis redes:</p>
      <div className="flex flex-col gap-3">
        {data.socialLinks.map(link => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 px-5 py-3.5 bg-card border-[1.5px] border-border-custom rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(180,150,100,0.2)] hover:border-primary-light"
          >
            <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg text-white shrink-0 ${SOCIAL_BG[link.icon] || 'bg-primary'}`}>
              {SOCIAL_ICONS[link.icon] || '🔗'}
            </span>
            <span className="text-base font-medium text-text-dark">{link.name}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
