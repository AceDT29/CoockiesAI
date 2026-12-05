/**
 * Comparte un enlace usando la Web Share API y, si no está disponible o el
 * usuario la cancela, cae a copiar al portapapeles.
 *
 * @param {{ title?: string, text?: string, url: string }} payload
 * @returns {Promise<'shared'|'copied'|'prompted'|'cancelled'>}
 */
export async function shareOrCopy({ title = '', text = '', url }) {
  if (!url) return 'cancelled'

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      await navigator.share({ title, text, url })
      return 'shared'
    } catch {
      // El usuario canceló el diálogo nativo: no hacemos nada más.
      return 'cancelled'
    }
  }

  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    if (typeof window !== 'undefined') {
      window.prompt('Copia el enlace:', url)
      return 'prompted'
    }
    return 'cancelled'
  }
}
