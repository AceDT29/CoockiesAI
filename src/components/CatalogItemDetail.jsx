import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Copy,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Share2,
  Tag,
} from 'lucide-react'
import {
  buildItemWhatsappUrl,
  getCatalogItemPath,
  isLocalUrl,
  toAbsoluteUrl,
} from '../utils/whatsapp'
import {
  DEFAULT_CORNER_STYLE,
  getCornerStyleVars,
  normalizeCornerStyle,
} from '../constants/cornerStyles'

export default function CatalogItemDetail({
  item,
  businessName,
  businessSlug,
  whatsapp,
  theme,
  onBack,
  isOwner = false,
  cornerStyle = DEFAULT_CORNER_STYLE,
}) {
  const [copied, setCopied] = useState(false)
  const activeCornerStyle = normalizeCornerStyle(cornerStyle)
  const cornerStyleVars = getCornerStyleVars(activeCornerStyle)
  const catalogCornerClass = `catalog-corners-${activeCornerStyle}`

  const itemPath = getCatalogItemPath(businessSlug, item.id)
  const itemLink = toAbsoluteUrl(itemPath)
  const whatsappUrl = buildItemWhatsappUrl({
    whatsapp,
    item,
    itemUrl: itemPath,
  })

  const isProduct = item.type === 'product'
  const typeLabel = isProduct ? 'Producto' : 'Servicio'

  const handleCopy = async () => {
    if (!itemLink) return

    try {
      await navigator.clipboard.writeText(itemLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copia el enlace de este producto:', itemLink)
    }
  }

  const handleShare = async () => {
    if (!itemLink) return

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: item.name,
          text: `Mira ${item.name} en ${businessName}`,
          url: itemLink,
        })
        return
      } catch {
        // El usuario canceló el diálogo nativo: no hacemos nada.
        return
      }
    }

    handleCopy()
  }

  return (
    <div
      className={`flex-1 w-full min-h-[calc(100vh-65px)] px-4 pt-6 pb-16 transition-all duration-300 ${catalogCornerClass}`}
      style={{ background: theme.background, ...cornerStyleVars }}
    >
      <div className="max-w-[900px] mx-auto">
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-[var(--catalog-control-radius)] transition-all duration-300 hover:opacity-90 shadow-xs cursor-pointer"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.borderColor,
              color: theme.textColor,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al catálogo</span>
          </button>

          {isOwner && (
            <Link
              to="/admin"
              className="text-xs font-semibold px-3 py-2 rounded-[var(--catalog-control-radius)] border transition-all hover:opacity-90"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.borderColor,
                color: theme.accent,
              }}
            >
              Gestionar catálogo
            </Link>
          )}
        </div>

        <article
          className="rounded-[var(--catalog-card-radius)] border overflow-hidden shadow-xl"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.borderColor,
            color: theme.textColor,
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div
              className="min-h-[280px] md:min-h-[460px] flex items-center justify-center overflow-hidden"
              style={{ background: theme.navbar }}
            >
              {item.photo ? (
                <img
                  src={item.photo}
                  alt={item.name}
                  className="w-full h-full max-h-[520px] object-cover"
                />
              ) : (
                <ImageIcon className="w-16 h-16 text-white/80" />
              )}
            </div>

            <div className="p-6 sm:p-8 flex flex-col">
              <span
                className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-[var(--catalog-pill-radius)] text-[11px] font-bold border mb-3"
                style={{
                  backgroundColor: `${theme.accent}20`,
                  borderColor: `${theme.accent}40`,
                  color: theme.isDark ? '#ffffff' : theme.textColor,
                }}
              >
                <Tag className="w-3.5 h-3.5" />
                {typeLabel}
              </span>

              <h1
                className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2"
                style={{
                  fontFamily: theme.fontHeading,
                  color: theme.textColor,
                }}
              >
                {item.name}
              </h1>

              <p
                className="text-3xl font-extrabold mb-5"
                style={{
                  fontFamily: theme.fontHeading,
                  color: theme.accent,
                }}
              >
                ${Number(item.price ?? 0).toFixed(2)}
                <span className="text-sm font-normal opacity-70"> USD</span>
              </p>

              {item.details && (
                <p
                  className="text-sm leading-relaxed whitespace-pre-line mb-6"
                  style={{
                    fontFamily: theme.fontBody,
                    color: theme.textLight,
                  }}
                >
                  {item.details}
                </p>
              )}

              <div className="mt-auto space-y-3">
                {itemLink && (
                  <div>
                    <label
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: theme.textLight }}
                    >
                      Enlace único de este producto
                    </label>
                    <div
                      className="flex items-center gap-2 rounded-[var(--catalog-control-radius)] border px-3 py-2"
                      style={{
                        backgroundColor: `${theme.accent}0a`,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <Link2
                        className="w-4 h-4 shrink-0"
                        style={{ color: theme.accent }}
                      />
                      <input
                        readOnly
                        value={itemLink}
                        onFocus={(event) => event.target.select()}
                        className="flex-1 min-w-0 bg-transparent text-xs outline-none font-mono"
                        style={{ color: theme.textColor }}
                      />
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="shrink-0 inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-[var(--catalog-control-radius)] transition-all hover:opacity-90 cursor-pointer"
                        style={{
                          backgroundColor: theme.accent,
                          color: '#ffffff',
                        }}
                        title="Copiar enlace"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copied ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                    {isOwner && isLocalUrl(itemLink) && (
                      <p
                        className="text-[11px] leading-relaxed mt-2"
                        style={{ color: theme.textLight }}
                      >
                        Estás probando en local. Para compartir este enlace por
                        WhatsApp fuera de tu red, define{' '}
                        <code className="font-mono">VITE_PUBLIC_APP_URL</code>{' '}
                        con tu dominio público.
                      </p>
                    )}
                  </div>
                )}

                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 bg-whatsapp text-white rounded-[var(--catalog-control-radius)] text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-whatsapp-hover hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(37,211,102,0.3)] shadow-xs"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Pedir por WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 bg-whatsapp text-white rounded-[var(--catalog-control-radius)] text-sm font-bold flex items-center justify-center gap-2 shadow-xs opacity-50 cursor-not-allowed"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>WhatsApp no disponible</span>
                  </button>
                )}

                {itemLink && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-full py-2.5 rounded-[var(--catalog-control-radius)] text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-all hover:opacity-90 cursor-pointer"
                    style={{
                      borderColor: theme.borderColor,
                      color: theme.textColor,
                      backgroundColor: 'transparent',
                    }}
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Compartir este producto</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>

        <p
          className="text-center text-xs mt-5"
          style={{ color: theme.textLight }}
        >
          El enlace incluye este producto para que {businessName} sepa
          exactamente qué quieres pedir.
        </p>
      </div>
    </div>
  )
}
