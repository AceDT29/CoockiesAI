import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { publicService } from '../services/publicService'

/**
 * Resuelve el negocio que debe pintar una vista pública o de propietario.
 *
 * - Si el slug es el del negocio autenticado, usa el objeto completo en
 *   memoria (con cambios recientes) sin pedirlo otra vez.
 * - Si es otro slug, lo trae de /api/public/businesses/:slug.
 * - Sin slug (`/feed`, `/demo`, `/catalogo`) usa el negocio propio o la demo.
 */
export function useBusinessView(tenantSlug) {
  const { business, demoBusiness, initializing } = useAuth()

  const [publicBusiness, setPublicBusiness] = useState(null)
  const [requestedSlug, setRequestedSlug] = useState('')
  const [error, setError] = useState(null)

  const isOwner = Boolean(
    business && (!tenantSlug || business.slug === tenantSlug)
  )
  const isDemo = Boolean(tenantSlug && tenantSlug === demoBusiness.slug)

  useEffect(() => {
    if (initializing || !tenantSlug || isOwner || isDemo) return undefined

    let active = true

    publicService
      .getBusinessBySlug(tenantSlug)
      .then((result) => {
        if (!active) return
        setPublicBusiness(result)
        setError(result ? null : new Error('BUSINESS_NOT_FOUND'))
        setRequestedSlug(tenantSlug)
      })
      .catch((requestError) => {
        if (!active) return
        setPublicBusiness(null)
        setError(requestError)
        setRequestedSlug(tenantSlug)
      })

    return () => {
      active = false
    }
  }, [tenantSlug, isOwner, isDemo, initializing])

  const waitingPublic =
    Boolean(tenantSlug) &&
    !isOwner &&
    !isDemo &&
    !initializing &&
    requestedSlug !== tenantSlug

  let targetBusiness
  if (isOwner) targetBusiness = business
  else if (tenantSlug) targetBusiness = isDemo ? demoBusiness : publicBusiness
  else targetBusiness = business || demoBusiness

  const notFound = !isOwner && Boolean(error?.status === 404)

  return {
    targetBusiness,
    isOwner,
    isDemo,
    loading: initializing || waitingPublic,
    notFound,
    error: notFound ? null : error,
  }
}
