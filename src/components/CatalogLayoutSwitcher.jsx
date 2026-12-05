import { Frame, LayoutGrid, Rows3 } from 'lucide-react'
import { CATALOG_LAYOUTS } from '../constants/catalogLayouts'

const LAYOUT_ICONS = {
  gallery: Frame,
  list: Rows3,
  mosaic: LayoutGrid,
}

/**
 * Selector animado del estilo de presentación del catálogo.
 * La píldora activa se desliza entre las tres opciones.
 */
export default function CatalogLayoutSwitcher({
  value,
  onChange,
  theme,
  className = '',
}) {
  const activeIndex = Math.max(
    0,
    CATALOG_LAYOUTS.findIndex((layout) => layout.id === value),
  )

  return (
    <div
      className={`inline-flex rounded-[var(--catalog-card-radius)] border p-1 shadow-sm ${className}`}
      style={{
        backgroundColor: theme?.cardBg || '#ffffff',
        borderColor: theme?.borderColor || '#e8ddd0',
      }}
      role="group"
      aria-label="Estilo de presentación del catálogo"
    >
      <div className="relative grid flex-1 grid-cols-3">
        <span
          aria-hidden="true"
          className="catalog-switcher-pill pointer-events-none absolute inset-y-0 left-0 z-0 rounded-[var(--catalog-control-radius)] shadow-md transition-transform duration-300 ease-out"
          style={{
            width: `${100 / CATALOG_LAYOUTS.length}%`,
            transform: `translateX(${activeIndex * 100}%)`,
            background:
              theme?.navbar ||
              'linear-gradient(135deg, #f9ba48 0%, #ed6e4e 55%, #d54039 100%)',
          }}
        />

        {CATALOG_LAYOUTS.map((layout) => {
          const Icon = LAYOUT_ICONS[layout.id] || LayoutGrid
          const isActive = layout.id === value

          return (
            <button
              key={layout.id}
              type="button"
              onClick={() => onChange(layout.id)}
              aria-pressed={isActive}
              title={layout.description}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[var(--catalog-control-radius)] px-3 py-2 text-[11px] font-bold transition-colors duration-300 sm:text-xs ${
                isActive ? 'catalog-switcher-active' : ''
              }`}
              style={{
                color: isActive ? '#ffffff' : theme?.textColor || '#3b2418',
                fontFamily: theme?.fontBody,
              }}
            >
              <Icon className="h-4 w-4" />
              <span>{layout.shortName}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
