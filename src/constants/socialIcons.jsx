/* eslint-disable react-refresh/only-export-components -- Este módulo comparte
   constantes de iconos junto al componente SocialIcon. */
import facebookIcon from '../assets/facebook.svg'
import instagramIcon from '../assets/instagram.svg'
import linkedinIcon from '../assets/linkedin.svg'
import tiktokIcon from '../assets/tiktok.svg'
import twitterIcon from '../assets/twitter.svg'
import webIcon from '../assets/web.svg'
import whatsappIcon from '../assets/whatsapp.svg'
import youtubeIcon from '../assets/youtube.svg'

export const SOCIAL_ICONS = {
  facebook: facebookIcon,
  instagram: instagramIcon,
  linkedin: linkedinIcon,
  tiktok: tiktokIcon,
  twitter: twitterIcon,
  website: webIcon,
  web: webIcon,
  whatsapp: whatsappIcon,
  youtube: youtubeIcon,
}

export const SOCIAL_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  facebook: 'Facebook',
  twitter: 'X / Twitter',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  website: 'Sitio Web',
}

export function SocialIcon({ icon, className = 'w-5 h-5', alt = '' }) {
  const iconSrc = SOCIAL_ICONS[icon]
  if (iconSrc) {
    return (
      <img
        src={iconSrc}
        alt={alt || icon || 'Red Social'}
        className={`${className} object-contain`}
      />
    )
  }
  return <span className="text-base select-none">🔗</span>
}
