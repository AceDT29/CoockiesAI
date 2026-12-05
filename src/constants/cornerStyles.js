/**
 * Estilo de bordes del catálogo.
 *
 * El negocio elige entre esquinas totalmente rectas o redondeadas.
 * Se guarda dentro de `theme.customStyles.cornerStyle`, que el backend
 * persiste como JSON junto al resto de la personalización.
 */

export const CORNER_STYLES = [
  {
    id: 'square',
    name: 'Cuadrados',
    description: 'Bordes totalmente rectos, con personalidad gráfica.',
  },
  {
    id: 'rounded',
    name: 'Redondeados',
    description: 'Bordes suaves y cercanos, más amigables.',
  },
]

export const DEFAULT_CORNER_STYLE = 'rounded'

export function normalizeCornerStyle(value) {
  return CORNER_STYLES.some((style) => style.id === value)
    ? value
    : DEFAULT_CORNER_STYLE
}

/**
 * Estilo de bordes elegido por el negocio.
 * @param {object|null|undefined} theme
 */
export function getCornerStyle(theme) {
  return normalizeCornerStyle(theme?.customStyles?.cornerStyle)
}

/**
 * Variables CSS que heredan las tarjetas y controles del catálogo.
 * En modo cuadrado todos los radios son 0, sin excepciones.
 * @param {string} style
 */
export function getCornerStyleVars(style) {
  const rounded = normalizeCornerStyle(style) === 'rounded'

  return {
    '--catalog-card-radius': rounded ? '1rem' : '0px',
    '--catalog-control-radius': rounded ? '0.75rem' : '0px',
    '--catalog-pill-radius': rounded ? '9999px' : '0px',
  }
}
