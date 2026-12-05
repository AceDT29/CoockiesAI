/**
 * Conversión de imágenes a WebP antes de subirlas.
 *
 * El backend acepta JPG, PNG, WebP y AVIF, pero guarda los bytes originales.
 * Convertir en el navegador reduce mucho el peso de las fotos del catálogo sin
 * tocar el servidor ni añadir procesamiento en Vercel.
 *
 * `browser-image-compression` ya usa Canvas por dentro, respeta la orientación
 * EXIF y ejecuta el trabajo en un Web Worker para no bloquear la UI. Se carga
 * de forma diferida para que no pese en la primera visita.
 */

const CONVERTIBLE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])

export const IMAGE_PRESETS = Object.freeze({
  // Logos: se muestran pequeños, pero conviene conservar nitidez.
  logo: { maxWidthOrHeight: 1024, maxSizeMB: 0.8, initialQuality: 0.9 },
  // Fotos de servicio (modelo legacy): buena calidad sin ser pesadas.
  photo: { maxWidthOrHeight: 2048, maxSizeMB: 2.5, initialQuality: 0.9 },
  // Catálogo: prioridad a la calidad. 2560 px y 0.94 se ven prácticamente
  // idénticos al original en pantalla, y el backend admite hasta 5 MB.
  catalog: { maxWidthOrHeight: 2560, maxSizeMB: 4, initialQuality: 0.94 },
})

function buildWebpFile(blob, originalName) {
  const base =
    String(originalName || 'imagen')
      .replace(/\.[^.]+$/, '')
      .trim() || 'imagen'

  return new File([blob], `${base}.webp`, {
    type: 'image/webp',
    lastModified: Date.now(),
  })
}

/**
 * Convierte una imagen JPG/PNG/AVIF a WebP y la redimensiona si hace falta.
 *
 * Es tolerante a fallos: si el navegador no puede codificar WebP, si el
 * archivo no es una imagen o si la conversión no reduce el peso, devuelve el
 * archivo original para no romper la subida.
 *
 * @param {File|Blob} file
 * @param {{ maxWidthOrHeight?: number, maxSizeMB?: number, initialQuality?: number }} [options]
 * @returns {Promise<File|Blob>}
 */
export async function convertImageToWebp(
  file,
  { maxWidthOrHeight = 1600, maxSizeMB = 1.5, initialQuality = 0.82 } = {}
) {
  if (!file || typeof Blob === 'undefined' || !(file instanceof Blob)) {
    return file
  }

  // Algunos navegadores no rellenan `file.type`; inferimos por extensión.
  const name = String(file.name || '').toLowerCase()
  const type =
    file.type ||
    (/\.jpe?g$/.test(name)
      ? 'image/jpeg'
      : /\.png$/.test(name)
        ? 'image/png'
        : /\.avif$/.test(name)
          ? 'image/avif'
          : /\.webp$/.test(name)
            ? 'image/webp'
            : '')

  // Solo intentamos convertir imágenes raster soportadas.
  if (!CONVERTIBLE_TYPES.has(type)) return file

  // Ya es WebP y pesa poco: no hay nada que ganar.
  if (type === 'image/webp' && file.size <= maxSizeMB * 1024 * 1024) {
    return file
  }

  try {
    const { default: imageCompression } = await import(
      'browser-image-compression'
    )

    const output = await imageCompression(file, {
      fileType: 'image/webp',
      maxWidthOrHeight,
      maxSizeMB,
      initialQuality,
      useWebWorker: true,
      preserveExif: false,
      alwaysKeepResolution: false,
    })

    // Algunos navegadores no codifican WebP y devuelven otro tipo. En ese caso
    // es mejor subir el original que enviar un Content-Type incorrecto.
    if (!output || output.type !== 'image/webp') return file

    // Si el WebP resultante no es más liviano, conservamos el original.
    if (output.size >= file.size) return file

    return buildWebpFile(output, file.name)
  } catch (error) {
    console.warn(
      '[imageConversion] No se pudo convertir a WebP; se sube el original:',
      error
    )
    return file
  }
}
