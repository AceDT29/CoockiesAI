import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import logoCircle from '../assets/logo-circle.png'
import { isLocalUrl, toAbsoluteUrl } from '../utils/whatsapp'
import { qrService } from '../services/qrService'
import {
  AlertTriangle,
  ChartColumn,
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Printer,
  QrCode,
  Store,
  X,
} from 'lucide-react'

const QR_SIZE = 1024
const LOGO_RATIO = 0.2
const QR_DARK = '#2d2013'
const QR_LIGHT = '#ffffff'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('LOGO_LOAD_FAILED'))
    image.src = src
  })
}

function imageToDataUrl(src) {
  return fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error('LOGO_FETCH_FAILED')
      return response.blob()
    })
    .then(
      (blob) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => reject(new Error('LOGO_READ_FAILED'))
          reader.readAsDataURL(blob)
        })
    )
}

function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function drawLogoOnCanvas(canvas, logoImage) {
  const size = canvas.width
  const logoSize = size * LOGO_RATIO
  const pad = logoSize * 0.16
  const boxSize = logoSize + pad * 2
  const x = (size - boxSize) / 2
  const y = (size - boxSize) / 2

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.fillStyle = QR_LIGHT
  roundRectPath(ctx, x, y, boxSize, boxSize, boxSize * 0.22)
  ctx.fill()
  ctx.drawImage(logoImage, x + pad, y + pad, logoSize, logoSize)
  ctx.restore()
}

async function buildSvgWithLogo(text, logoDataUrl) {
  const svg = await QRCode.toString(text, {
    type: 'svg',
    margin: 4,
    errorCorrectionLevel: 'H',
    color: { dark: QR_DARK, light: QR_LIGHT },
  })

  if (!logoDataUrl) return svg

  const viewBox = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
  if (!viewBox) return svg

  const size = Number(viewBox[1])
  const logoSize = size * LOGO_RATIO
  const pad = logoSize * 0.16
  const boxSize = logoSize + pad * 2
  const x = (size - boxSize) / 2
  const y = (size - boxSize) / 2

  const overlay = [
    `<rect x="${x}" y="${y}" width="${boxSize}" height="${boxSize}" rx="${boxSize * 0.22}" fill="${QR_LIGHT}"/>`,
    `<image x="${x + pad}" y="${y + pad}" width="${logoSize}" height="${logoSize}" href="${logoDataUrl}" xlink:href="${logoDataUrl}" preserveAspectRatio="xMidYMid meet"/>`,
  ].join('')

  const withNamespace = svg.includes('xmlns:xlink')
    ? svg
    : svg.replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')

  return withNamespace.replace('</svg>', `${overlay}</svg>`)
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function sanitizeFilename(value, fallback = 'catalogo') {
  const clean = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return clean || fallback
}

function buildPrintDocument({ qrDataUrl, logoDataUrl, businessName, catalogUrl }) {
  const safeName = escapeHtml(businessName || 'Nuestro negocio')
  const safeUrl = escapeHtml(catalogUrl)

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>QR de ${safeName}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      color: #2d2013;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .card {
      width: 340px;
      padding: 30px 26px 24px;
      border: 2px solid #e8ddd0;
      border-radius: 28px;
      text-align: center;
      background: #fffdf8;
    }
    .logo {
      width: 76px;
      height: 76px;
      border-radius: 999px;
      object-fit: cover;
      display: block;
      margin: 0 auto 12px;
    }
    .brand {
      margin: 0;
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #b8885a;
      font-weight: 700;
    }
    h1 {
      margin: 8px 0 0;
      font-size: 22px;
      line-height: 1.2;
      color: #2d2013;
    }
    .lead {
      margin: 8px 0 18px;
      font-size: 13px;
      color: #7a6a58;
    }
    .qr {
      width: 240px;
      height: 240px;
      display: block;
      margin: 0 auto;
      border-radius: 18px;
      background: #ffffff;
    }
    .url {
      margin: 16px 0 0;
      font-family: 'Courier New', monospace;
      font-size: 10px;
      color: #6b5b49;
      word-break: break-all;
    }
    .footer {
      margin: 18px 0 0;
      padding-top: 12px;
      border-top: 1px solid #efe6da;
      font-size: 10px;
      color: #a08f7d;
    }
  </style>
</head>
<body>
  <div class="card">
    ${logoDataUrl ? `<img class="logo" src="${logoDataUrl}" alt="CocoteroAI" />` : ''}
    <p class="brand">CocoteroAI</p>
    <h1>${safeName}</h1>
    <p class="lead">Escanea para ver nuestro catálogo</p>
    <img class="qr" src="${qrDataUrl}" alt="Código QR del catálogo de ${safeName}" />
    <p class="url">${safeUrl}</p>
    <p class="footer">Hecho con CocoteroAI</p>
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`
}

export default function CatalogQrModal({
  onClose,
  business = null,
  accountStatus = null,
}) {
  const canvasRef = useRef(null)
  const qrDataUrlRef = useRef('')
  const logoDataUrlRef = useRef('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [shortPath, setShortPath] = useState('')
  const [scans, setScans] = useState(null)
  const [linkLoading, setLinkLoading] = useState(true)

  const slug = business?.slug || ''
  const businessName = business?.name || 'Mi negocio'
  const catalogPath = slug ? `/${slug}/catalogo` : ''
  const catalogUrl = useMemo(() => {
    const path = shortPath || catalogPath
    return path ? toAbsoluteUrl(path) : ''
  }, [shortPath, catalogPath])
  const usesShortLink = Boolean(shortPath)
  const missingCatalogUrl = !catalogUrl
  const showLocalWarning = Boolean(catalogUrl && isLocalUrl(catalogUrl))
  const showPendingWarning = Boolean(accountStatus && accountStatus !== 'active')

  const scanChart = useMemo(() => {
    if (!scans?.daily?.length) return null

    const days = scans.daily.slice(-14)
    const max = Math.max(1, ...days.map((day) => day.count))
    return { days, max }
  }, [scans])

  // El enlace corto es estable y no depende del slug actual del negocio.
  useEffect(() => {
    let active = true

    qrService
      .getMyQr()
      .then((qr) => {
        if (!active) return
        setShortPath(qr.path)
        setScans(qr.scans)
      })
      .catch((err) => {
        console.warn(
          '[CatalogQrModal] Enlace corto no disponible:',
          err?.message || err
        )
      })
      .finally(() => {
        if (active) setLinkLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (linkLoading) return undefined
    if (!catalogUrl) return undefined

    let cancelled = false

    qrDataUrlRef.current = ''

    async function generate() {
      try {
        const canvas = canvasRef.current
        if (!canvas) return

        await QRCode.toCanvas(canvas, catalogUrl, {
          width: QR_SIZE,
          margin: 4,
          errorCorrectionLevel: 'H',
          color: { dark: QR_DARK, light: QR_LIGHT },
        })

        // `qrcode` fija width/height inline con el tamaño de render (1024px).
        // Los limpiamos para que el canvas se muestre con su tamaño CSS.
        canvas.style.width = ''
        canvas.style.height = ''

        const logoImage = await loadImage(logoCircle)
        drawLogoOnCanvas(canvas, logoImage)

        qrDataUrlRef.current = canvas.toDataURL('image/png')
        logoDataUrlRef.current = await imageToDataUrl(logoCircle)

        if (!cancelled) setLoading(false)
      } catch (err) {
        if (cancelled) return
        console.warn('[CatalogQrModal] No se pudo generar el QR:', err)
        setError(
          'No pudimos generar el código QR. Revisa tu conexión e inténtalo de nuevo.'
        )
        setLoading(false)
      }
    }

    generate()

    return () => {
      cancelled = true
    }
  }, [linkLoading, catalogUrl])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const handleCopy = useCallback(async () => {
    if (!catalogUrl) return
    try {
      await navigator.clipboard.writeText(catalogUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copia el enlace del catálogo:', catalogUrl)
    }
  }, [catalogUrl])

  const handleDownloadPng = useCallback(() => {
    if (!qrDataUrlRef.current) return
    downloadDataUrl(
      qrDataUrlRef.current,
      `qr-${sanitizeFilename(slug)}.png`
    )
  }, [slug])

  const handleDownloadSvg = useCallback(async () => {
    if (!catalogUrl) return
    try {
      const svg = await buildSvgWithLogo(catalogUrl, logoDataUrlRef.current)
      downloadBlob(
        new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
        `qr-${sanitizeFilename(slug)}.svg`
      )
    } catch (err) {
      console.warn('[CatalogQrModal] No se pudo descargar el SVG:', err)
      setError('No pudimos generar el SVG. Inténtalo de nuevo.')
    }
  }, [catalogUrl, slug])

  const handlePrint = useCallback(() => {
    if (!qrDataUrlRef.current) return

    const printWindow = window.open('', '_blank', 'width=900,height=1200')
    if (!printWindow) {
      setError('Permite las ventanas emergentes para imprimir la tarjeta.')
      return
    }

    printWindow.document.open()
    printWindow.document.write(
      buildPrintDocument({
        qrDataUrl: qrDataUrlRef.current,
        logoDataUrl: logoDataUrlRef.current,
        businessName,
        catalogUrl,
      })
    )
    printWindow.document.close()
    printWindow.focus()
  }, [businessName, catalogUrl])

  const actionClass =
    'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-qr-title"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-border-custom bg-card shadow-[0_24px_70px_rgba(45,32,19,0.35)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-custom px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="catalog-qr-title"
                className="text-base font-bold text-text-dark"
              >
                Código QR del catálogo
              </h2>
              <p className="text-[11px] text-text-light">
                Tus clientes escanean y abren tu catálogo público.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-light transition-all hover:bg-cream hover:text-text-dark cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="flex flex-col items-center gap-2.5 rounded-3xl border border-border-custom bg-cream px-4 py-5 text-center">
            <img
              src={logoCircle}
              alt="CocoteroAI"
              className="h-12 w-12 rounded-full border border-white/70 object-cover shadow-sm"
            />
            <p className="max-w-[240px] truncate text-sm font-bold text-text-dark">
              {businessName}
            </p>

            <div className="relative rounded-2xl bg-white p-3 shadow-sm">
              <canvas
                ref={canvasRef}
                width={QR_SIZE}
                height={QR_SIZE}
                aria-label="Código QR del catálogo"
                className="block h-[210px] w-[210px]"
              />
              {loading && !missingCatalogUrl && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/85">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
              )}
              {missingCatalogUrl && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/90 p-3 text-center text-[11px] font-medium text-red-600">
                  Sin enlace público
                </div>
              )}
              {!loading && error && !missingCatalogUrl && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/90 p-3 text-center text-[11px] font-medium text-red-600">
                  No se pudo generar el QR
                </div>
              )}
            </div>

            <p className="text-xs font-medium text-text-medium">
              Escanea para ver nuestro catálogo
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-border-custom bg-cream px-3 py-2">
            <Store className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-primary-dark">
              {catalogUrl || 'Sin enlace público'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!catalogUrl}
              className="shrink-0 rounded-lg p-1.5 text-text-medium transition-all hover:bg-white hover:text-text-dark disabled:opacity-40 cursor-pointer"
              aria-label="Copiar enlace del catálogo"
              title="Copiar enlace"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          {scans && (
            <div className="mt-3 rounded-xl border border-border-custom bg-cream px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-text-medium">
                  <ChartColumn className="h-3.5 w-3.5 text-primary" />
                  Escaneos
                </span>
                <span className="text-[10px] text-text-light">
                  últimos {scans.days} días
                </span>
              </div>

              <div className="mt-1.5 flex items-end justify-between gap-3">
                <span className="text-2xl font-bold leading-none text-text-dark">
                  {scans.total}
                </span>
                {scanChart && (
                  <div
                    className="flex h-9 flex-1 items-end gap-1"
                    role="img"
                    aria-label={`Escaneos de los últimos ${scanChart.days.length} días`}
                  >
                    {scanChart.days.map((day) => (
                      <div
                        key={day.date}
                        title={`${day.date}: ${day.count} escaneo${
                          day.count === 1 ? '' : 's'
                        }`}
                        className={`flex-1 rounded-t ${
                          day.count > 0 ? 'bg-primary/80' : 'bg-primary/20'
                        }`}
                        style={{
                          height: `${Math.max(
                            day.count > 0 ? 4 : 2,
                            Math.round((day.count / scanChart.max) * 36)
                          )}px`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <p className="mt-1.5 text-[10px] leading-relaxed text-text-light">
                Conteo anónimo y agregado por día. No guardamos IPs ni datos
                personales.
              </p>
            </div>
          )}

          {missingCatalogUrl && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Este negocio aún no tiene un enlace público. Guarda el enlace del
                negocio antes de generar el QR.
              </p>
            </div>
          )}

          {showLocalWarning && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Este enlace apunta a tu red local. Configura{' '}
                <code className="font-mono">VITE_PUBLIC_APP_URL</code> para que
                el QR funcione fuera de tu red antes de imprimirlo.
              </p>
            </div>
          )}

          {showPendingWarning && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Tu cuenta aún no está activa. El QR se generará igualmente, pero
                el catálogo será visible cuando se apruebe y publique tu negocio.
              </p>
            </div>
          )}

          {error && !loading && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={loading || !catalogUrl || Boolean(error)}
              className={`${actionClass} bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-md`}
            >
              <Download className="h-4 w-4" />
              <span>Descargar PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={loading || !catalogUrl}
              className={`${actionClass} border-[1.5px] border-border-custom bg-cream text-text-dark hover:bg-cream/70`}
            >
              <FileCode2 className="h-4 w-4" />
              <span>Descargar SVG</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={loading || !catalogUrl || Boolean(error)}
              className={`${actionClass} border-[1.5px] border-border-custom bg-cream text-text-dark hover:bg-cream/70`}
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir tarjeta</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!catalogUrl}
              className={`${actionClass} border-[1.5px] border-border-custom bg-cream text-text-dark hover:bg-cream/70`}
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
            </button>
          </div>

          <p className="mt-3 text-center text-[10px] leading-relaxed text-text-light">
            {usesShortLink
              ? 'El QR usa un enlace corto estable: puedes cambiar el enlace del negocio sin reimprimir la tarjeta.'
              : 'El QR usa el enlace público de tu catálogo. Si cambias el enlace del negocio, deberás generar e imprimir uno nuevo.'}
          </p>
        </div>
      </div>
    </div>
  )
}
