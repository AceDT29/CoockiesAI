/**
 * Estilos de presentación del catálogo público.
 *
 * El negocio elige un estilo por defecto desde el personalizador de marca
 * (se guarda dentro de `theme.customStyles.catalogLayout`, que el backend
 * persiste como JSON). Cada visitante puede cambiarlo en vivo; su elección
 * se recuerda solo en su navegador.
 */

export const CATALOG_LAYOUTS = [
  {
    id: 'gallery',
    name: 'Galería de Arte',
    shortName: 'Galería',
    description:
      'Piezas de distintos tamaños con profundidad, textura y aire de galería.',
  },
  {
    id: 'list',
    name: 'Lista Editorial',
    shortName: 'Lista',
    description:
      'Filas amplias con la foto siempre visible, detalles y precio a la vista.',
  },
  {
    id: 'mosaic',
    name: 'Mosaico Compacto',
    shortName: 'Mosaico',
    description:
      'Cuadros pequeños para mostrar más productos de un solo vistazo.',
  },
]

export const DEFAULT_CATALOG_LAYOUT = 'gallery'

const STORAGE_PREFIX = 'cocoteroai.catalog.layout.'

export function normalizeCatalogLayout(value) {
  return CATALOG_LAYOUTS.some((layout) => layout.id === value)
    ? value
    : DEFAULT_CATALOG_LAYOUT
}

/**
 * Estilo por defecto definido por el negocio en su tema.
 * @param {object|null|undefined} theme
 */
export function getCatalogLayout(theme) {
  return normalizeCatalogLayout(theme?.customStyles?.catalogLayout)
}

export function readCatalogLayoutPreference(slug) {
  if (!slug || typeof window === 'undefined') return null

  try {
    const saved = window.localStorage.getItem(`${STORAGE_PREFIX}${slug}`)
    if (!saved) return null

    return CATALOG_LAYOUTS.some((layout) => layout.id === saved)
      ? saved
      : null
  } catch {
    return null
  }
}

export function saveCatalogLayoutPreference(slug, layout) {
  if (!slug || typeof window === 'undefined') return

  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${slug}`,
      normalizeCatalogLayout(layout),
    )
  } catch {
    // El navegador puede bloquear localStorage (modo privado). No es crítico.
  }
}
