export const THEME_TEMPLATES = [
  {
    id: 'cookies-classic',
    name: 'Cookies Clásico 🍪',
    category: 'Cálido & Artesanal',
    background: 'linear-gradient(180deg, #fef9f0 0%, #f7ede2 100%)',
    navbar: 'linear-gradient(135deg, #d4a373 0%, #b8885a 100%)',
    cardBg: '#ffffff',
    accent: '#d4a373',
    accentDark: '#b8885a',
    textColor: '#2d2013',
    textLight: '#8a7a6a',
    borderColor: '#e8ddd0',
    isDark: false,
  },
  {
    id: 'sunset-glow',
    name: 'Sunset Cálido 🌅',
    category: 'Cálido & Vibrante',
    background: 'linear-gradient(180deg, #fff5eb 0%, #fed7aa 100%)',
    navbar: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
    cardBg: '#ffffff',
    accent: '#f97316',
    accentDark: '#ea580c',
    textColor: '#431407',
    textLight: '#9a3412',
    borderColor: '#fdba74',
    isDark: false,
  },
  {
    id: 'midnight-cyber',
    name: 'Noche Cyber 🌌',
    category: 'Moderno & Oscuro',
    background: 'linear-gradient(180deg, #090d16 0%, #0f172a 100%)',
    navbar: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    cardBg: '#1e293b',
    accent: '#38bdf8',
    accentDark: '#0284c7',
    textColor: '#f8fafc',
    textLight: '#94a3b8',
    borderColor: '#334155',
    isDark: true,
  },
  {
    id: 'emerald-mint',
    name: 'Esmeralda & Menta 🍃',
    category: 'Fresco & Natural',
    background: 'linear-gradient(180deg, #ecfdf5 0%, #d1fae5 100%)',
    navbar: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    cardBg: '#ffffff',
    accent: '#10b981',
    accentDark: '#047857',
    textColor: '#064e3b',
    textLight: '#047857',
    borderColor: '#a7f3d0',
    isDark: false,
  },
  {
    id: 'berry-violet',
    name: 'Berry Sweet 🍇',
    category: 'Creativo & Dulce',
    background: 'linear-gradient(180deg, #fdf2f8 0%, #fce7f3 100%)',
    navbar: 'linear-gradient(135deg, #be185d 0%, #9d174d 100%)',
    cardBg: '#ffffff',
    accent: '#ec4899',
    accentDark: '#be185d',
    textColor: '#701a75',
    textLight: '#9d174d',
    borderColor: '#fbcfe8',
    isDark: false,
  },
  {
    id: 'golden-luxury',
    name: 'Dorado Luxury 👑',
    category: 'Elegante & Premium',
    background: 'linear-gradient(180deg, #1c1917 0%, #292524 100%)',
    navbar: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
    cardBg: '#292524',
    accent: '#f59e0b',
    accentDark: '#d97706',
    textColor: '#fef3c7',
    textLight: '#d6d3d1',
    borderColor: '#44403c',
    isDark: true,
  },
  {
    id: 'ocean-tide',
    name: 'Océano Marino 🌊',
    category: 'Tranquilo & Profesional',
    background: 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%)',
    navbar: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    cardBg: '#ffffff',
    accent: '#0ea5e9',
    accentDark: '#0369a1',
    textColor: '#082f49',
    textLight: '#0369a1',
    borderColor: '#bae6fd',
    isDark: false,
  },
  {
    id: 'choco-caramel',
    name: 'Choco & Caramelo 🍫',
    category: 'Gourmet & Delicioso',
    background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)',
    navbar: 'linear-gradient(135deg, #78350f 0%, #451a03 100%)',
    cardBg: '#ffffff',
    accent: '#b45309',
    accentDark: '#78350f',
    textColor: '#451a03',
    textLight: '#92400e',
    borderColor: '#fde68a',
    isDark: false,
  },
]

export const DEFAULT_THEME = THEME_TEMPLATES[0]

// Ayudante para normalizar cualquier tema antiguo o incompleto
export function normalizeTheme(business) {
  if (business?.theme) {
    return {
      ...DEFAULT_THEME,
      ...business.theme,
    }
  }

  // Si tiene un gradiente legacy
  if (business?.gradient) {
    const matched = THEME_TEMPLATES.find((t) => t.id === business.gradientPreset)
    if (matched) return matched

    return {
      ...DEFAULT_THEME,
      background: 'linear-gradient(180deg, #fef9f0 0%, #f7ede2 100%)',
      navbar: business.gradient,
      cardBg: '#ffffff',
      accent: '#d4a373',
      accentDark: '#b8885a',
      textColor: '#2d2013',
      isDark: false,
    }
  }

  return DEFAULT_THEME
}
