import {
  ArrowUpRight,
  Eye,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Trash2,
} from 'lucide-react'
import { buildItemWhatsappUrl } from '../utils/whatsapp'

const FALLBACK_MEDIA =
  'linear-gradient(135deg, #f9ba48 0%, #ed6e4e 55%, #d54039 100%)'

function priceLabel(item) {
  return `$${Number(item?.price ?? 0).toFixed(2)}`
}

function typeLabel(item) {
  return item?.type === 'product' ? 'Producto' : 'Servicio'
}

// Nombre único por producto para que View Transitions anime cada tarjeta
// desde su posición anterior hacia la nueva al cambiar de presentación.
function viewTransitionName(item) {
  return `catalog-item-${String(item?.id ?? 'item').replace(
    /[^a-zA-Z0-9_-]/g,
    '-',
  )}`
}

function MediaContent({ item, theme, className = '' }) {
  if (item.photo) {
    return (
      <img
        src={item.photo}
        alt={item.name}
        loading="lazy"
        className={`catalog-media-img h-full w-full object-cover ${className}`}
      />
    )
  }

  return (
    <span
      className={`catalog-media-fallback flex h-full w-full items-center justify-center ${className}`}
      style={{ background: theme?.navbar || FALLBACK_MEDIA }}
    >
      <ImageIcon className="h-11 w-11 text-white/80" />
    </span>
  )
}

function MediaFrame({ item, onOpen, className, children }) {
  if (onOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        title={`Ver detalle de ${item.name}`}
        className={className}
      >
        {children}
      </button>
    )
  }

  return <div className={className}>{children}</div>
}

function OwnerControls({
  item,
  onEdit,
  onDelete,
  className = '',
  compact = false,
  stacked = false,
}) {
  if (!onEdit && !onDelete) return null

  const sizeClass = compact ? 'h-7 w-7' : 'h-8 w-8'

  return (
    <div
      className={`absolute z-30 flex ${stacked ? 'flex-col' : 'items-center'} gap-1.5 ${className}`}
    >
      {onEdit && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onEdit(item)
          }}
          className={`inline-flex ${sizeClass} items-center justify-center rounded-[var(--catalog-control-radius)] border border-slate-200 bg-white/95 text-slate-700 shadow-md transition-all duration-200 hover:bg-slate-50`}
          title="Editar producto"
          aria-label={`Editar ${item.name}`}
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            if (
              window.confirm(
                `¿Seguro que deseas eliminar "${item.name}" del catálogo?`,
              )
            ) {
              onDelete(item.id)
            }
          }}
          className={`inline-flex ${sizeClass} items-center justify-center rounded-[var(--catalog-control-radius)] border border-red-200 bg-white/95 text-red-600 shadow-md transition-all duration-200 hover:bg-red-50`}
          title="Eliminar producto"
          aria-label={`Eliminar ${item.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

function WhatsappButton({ item, whatsappUrl, compact = false }) {
  const sizeClass = compact
    ? 'h-9 w-9'
    : 'px-4 py-2.5 text-xs font-bold'

  if (!whatsappUrl) {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex items-center justify-center gap-1.5 rounded-[var(--catalog-control-radius)] bg-whatsapp text-white opacity-50 ${sizeClass}`}
        title="WhatsApp no disponible"
      >
        <MessageCircle className="h-4 w-4" />
        {!compact && <span>WhatsApp no disponible</span>}
      </button>
    )
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      onClick={(event) => event.stopPropagation()}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[var(--catalog-control-radius)] bg-whatsapp text-white shadow-xs transition-all duration-300 hover:bg-whatsapp-hover hover:shadow-[0_6px_16px_rgba(37,211,102,0.35)] ${sizeClass}`}
      title="Pedir por WhatsApp"
      aria-label={`Pedir ${item.name} por WhatsApp`}
    >
      <MessageCircle className="h-4 w-4" />
      {!compact && <span>Pedir por WhatsApp</span>}
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Galería abstracta: piezas de museo, esquinas cortadas y marcos    */
/* ------------------------------------------------------------------ */
function GalleryCard({
  item,
  index,
  theme,
  whatsappUrl,
  onOpen,
  onEdit,
  onDelete,
}) {
  const pattern = index % 8
  const spanClass = [
    'row-span-2',
    pattern === 0 ? 'lg:col-span-2 lg:row-span-2' : '',
    pattern === 2 ? 'sm:row-span-3' : '',
    pattern === 5 ? 'lg:col-span-2' : '',
    pattern === 7 ? 'sm:row-span-3' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article
      className={`catalog-art-card group relative flex h-full flex-col ${spanClass}`}
      style={{
        '--i': index,
        '--catalog-line': theme.accent,
        viewTransitionName: viewTransitionName(item),
      }}
    >
      <div
        className="catalog-art-frame relative min-h-0 flex-1 overflow-hidden rounded-[var(--catalog-card-radius)]"
        style={{
          backgroundColor: theme.cardBg,
        }}
      >
        <MediaFrame
          item={item}
          onOpen={onOpen}
          className="catalog-media absolute inset-0 block h-full w-full overflow-hidden"
        >
          <MediaContent item={item} theme={theme} />

          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />

          {/* Plano diagonal abstracto */}
          <span
            aria-hidden="true"
            className="catalog-art-wedge pointer-events-none absolute right-0 top-0"
            style={{ background: theme.navbar || FALLBACK_MEDIA }}
          />

          {/* Número gigante en contorno */}
          <span
            aria-hidden="true"
            className="catalog-art-index pointer-events-none absolute select-none font-black leading-none text-transparent"
            style={{ WebkitTextStroke: '1px rgba(255,255,255,0.5)' }}
          >
            {String(index + 1).padStart(2, '0')}
          </span>

          <span className="catalog-art-caption pointer-events-none absolute inset-x-0 bottom-0 block p-5 pr-24 text-left text-white">
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.28em] text-white/70">
              {typeLabel(item)}
            </span>
            <span
              className="line-clamp-2 block font-bold leading-[1.05] drop-shadow-sm"
              style={{
                fontFamily: theme.fontHeading,
                fontSize: 'clamp(1.1rem, 2vw, 1.85rem)',
              }}
            >
              {item.name}
            </span>
            <span
              className="mt-2.5 inline-flex items-baseline gap-1 rounded-[var(--catalog-control-radius)] px-2 py-1 text-sm font-extrabold"
              style={{
                backgroundColor: theme.accent,
                color: theme.isDark ? '#1a120b' : '#ffffff',
                fontFamily: theme.fontHeading,
              }}
            >
              {priceLabel(item)}
              <span className="text-[9px] font-normal opacity-80">USD</span>
            </span>
          </span>
        </MediaFrame>

        <OwnerControls
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
          className="right-3 top-3"
        />

        <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-1.5">
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="catalog-square-action rounded-[var(--catalog-control-radius)]"
              title={`Ver detalle de ${item.name}`}
              aria-label={`Ver detalle de ${item.name}`}
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          <WhatsappButton item={item} whatsappUrl={whatsappUrl} compact />
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Lista editorial: filas amplias con imagen siempre visible        */
/* ------------------------------------------------------------------ */
function ListCard({
  item,
  index,
  theme,
  whatsappUrl,
  onOpen,
  onEdit,
  onDelete,
}) {
  const reversed = index % 2 === 1

  return (
    <article
      className={`catalog-list-card group relative flex h-full flex-col overflow-hidden rounded-[var(--catalog-card-radius)] border shadow-[0_4px_20px_rgba(0,0,0,0.07)] sm:flex-row ${
        reversed ? 'sm:flex-row-reverse' : ''
      }`}
      style={{
        '--i': index,
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor,
        color: theme.textColor,
        viewTransitionName: viewTransitionName(item),
      }}
    >
      <div className="relative h-56 w-full shrink-0 overflow-hidden border-b sm:h-auto sm:w-[240px] sm:border-b-0 sm:border-r lg:w-[280px]">
        <MediaFrame
          item={item}
          onOpen={onOpen}
          className="catalog-media absolute inset-0 block h-full w-full overflow-hidden"
        >
          <MediaContent item={item} theme={theme} />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent sm:bg-gradient-to-r" />
          <span
            className="absolute bottom-3 left-3 inline-flex h-7 min-w-7 items-center justify-center rounded-[var(--catalog-control-radius)] border border-white/30 bg-black/30 px-2 text-[10px] font-extrabold tracking-widest text-white backdrop-blur-sm"
            style={{ fontFamily: theme.fontBody }}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        </MediaFrame>

        <OwnerControls
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
          className="right-3 top-3"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span
              className="inline-flex items-center rounded-[var(--catalog-pill-radius)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em]"
              style={{
                backgroundColor: `${theme.accent}18`,
                color: theme.isDark ? '#ffffff' : theme.accent,
                fontFamily: theme.fontBody,
              }}
            >
              {typeLabel(item)}
            </span>
            <h3
              className="mt-1.5 text-lg font-bold leading-tight sm:text-xl"
              style={{ fontFamily: theme.fontHeading, color: theme.textColor }}
            >
              {item.name}
            </h3>
          </div>

          <p
            className="shrink-0 text-xl font-extrabold leading-none sm:text-2xl"
            style={{ fontFamily: theme.fontHeading, color: theme.accent }}
          >
            {priceLabel(item)}
            <span className="ml-0.5 text-[10px] font-normal opacity-60">
              USD
            </span>
          </p>
        </div>

        {item.details && (
          <p
            className="mt-2 line-clamp-3 text-xs leading-relaxed sm:text-sm"
            style={{ fontFamily: theme.fontBody, color: theme.textLight }}
          >
            {item.details}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex items-center gap-1.5 rounded-[var(--catalog-control-radius)] border px-3.5 py-2.5 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5"
              style={{
                borderColor: theme.borderColor,
                color: theme.textColor,
                fontFamily: theme.fontBody,
              }}
            >
              <span>Ver detalle</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          )}
          <WhatsappButton item={item} whatsappUrl={whatsappUrl} />
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Mosaico compacto: cuadros pequeños para abarcar más productos    */
/* ------------------------------------------------------------------ */
function MosaicCard({
  item,
  index,
  theme,
  whatsappUrl,
  onOpen,
  onEdit,
  onDelete,
}) {
  return (
    <article
      className="catalog-mosaic-card group relative flex h-full flex-col overflow-hidden rounded-[var(--catalog-card-radius)] border shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
      style={{
        '--i': index,
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor,
        color: theme.textColor,
        viewTransitionName: viewTransitionName(item),
      }}
    >
      <div className="catalog-shine relative">
        <MediaFrame
          item={item}
          onOpen={onOpen}
          className="catalog-media relative block aspect-[4/3] w-full overflow-hidden"
        >
          <MediaContent item={item} theme={theme} />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

          {item.details && (
            <span className="catalog-mosaic-details pointer-events-none absolute inset-x-0 top-0 block bg-gradient-to-b from-black/80 to-transparent px-3 pb-5 pr-10 pt-3 text-left text-[10px] leading-snug text-white/90">
              <span className="line-clamp-2 block">{item.details}</span>
            </span>
          )}

          <span className="pointer-events-none absolute inset-x-0 bottom-0 block p-3 text-left text-white">
            <span
              className="line-clamp-1 block text-sm font-bold leading-tight"
              style={{ fontFamily: theme.fontHeading }}
            >
              {item.name}
            </span>
            <span
              className="mt-0.5 inline-block text-sm font-extrabold"
              style={{ fontFamily: theme.fontHeading }}
            >
              {priceLabel(item)}
              <span className="ml-1 text-[9px] font-normal text-white/70">
                USD
              </span>
            </span>
          </span>
        </MediaFrame>

        <OwnerControls
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
          className="right-2 top-2"
          compact
          stacked
        />
      </div>

      <div
        className="flex items-center justify-between gap-2 px-2.5 py-2"
        style={{ backgroundColor: theme.cardBg }}
      >
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-w-0 items-center gap-1 text-[11px] font-bold transition-all duration-200 hover:opacity-75"
            style={{ color: theme.accent, fontFamily: theme.fontBody }}
          >
            <span>Ver más</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span />
        )}
        <WhatsappButton item={item} whatsappUrl={whatsappUrl} compact />
      </div>
    </article>
  )
}

export default function CatalogItemCard({
  layout = 'gallery',
  item,
  index = 0,
  theme,
  whatsapp,
  detailUrl,
  onOpen,
  onEdit,
  onDelete,
}) {
  const whatsappUrl = buildItemWhatsappUrl({
    whatsapp,
    item,
    itemUrl: detailUrl,
  })

  const props = {
    item,
    index,
    theme,
    whatsappUrl,
    onOpen,
    onEdit,
    onDelete,
  }

  if (layout === 'list') return <ListCard {...props} />
  if (layout === 'mosaic') return <MosaicCard {...props} />
  return <GalleryCard {...props} />
}
