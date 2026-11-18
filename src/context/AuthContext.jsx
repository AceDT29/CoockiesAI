import { createContext, useContext, useState, useEffect } from 'react'
import { THEME_TEMPLATES, DEFAULT_THEME, normalizeTheme } from '../constants/themeTemplates'

const AuthContext = createContext()

const DEMO_BUSINESS = {
  id: 'biz_demo_acedt',
  email: 'demo@cookiesai.com',
  password: 'admin',
  name: 'AceDT',
  slug: 'acedt',
  whatsapp: '584121234567',
  category: 'Diseño & Multimedia',
  tagline: 'Diseño gráfico, branding y creación de contenido digital',
  photo: '',
  theme: THEME_TEMPLATES[0],
  gradient: THEME_TEMPLATES[0].navbar,
  gradientPreset: THEME_TEMPLATES[0].id,
  socialLinks: [
    { id: 1, name: 'Instagram', url: 'https://instagram.com/', icon: 'instagram' },
    { id: 2, name: 'TikTok', url: 'https://tiktok.com/', icon: 'tiktok' },
    { id: 3, name: 'Facebook', url: 'https://facebook.com/', icon: 'facebook' },
  ],
  services: [
    {
      id: 1,
      name: 'Diseño de Logo',
      photo: '',
      price: 25.0,
      details: 'Diseño profesional de logotipo para tu marca o negocio. Incluye 3 propuestas y 2 revisiones.',
    },
    {
      id: 2,
      name: 'Edición de Video',
      photo: '',
      price: 40.0,
      details: 'Edición profesional de video para redes sociales. Hasta 60 segundos con efectos y música.',
    },
  ],
}

export function AuthProvider({ children }) {
  // Lista de negocios registrados
  const [businesses, setBusinesses] = useState(() => {
    try {
      const saved = localStorage.getItem('cookiesai_businesses')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((b) => ({
            ...b,
            theme: normalizeTheme(b),
          }))
        }
      }
    } catch (e) {
      console.error('Error al cargar negocios de localStorage:', e)
    }
    return [DEMO_BUSINESS]
  })

  // Sesión actual
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const session = localStorage.getItem('cookiesai_session')
      if (session) {
        const parsed = JSON.parse(session)
        return {
          ...parsed,
          theme: normalizeTheme(parsed),
        }
      }
    } catch (e) {
      console.error('Error al cargar sesión de localStorage:', e)
    }
    return null
  })

  // Guardar negocios en localStorage al cambiar
  useEffect(() => {
    try {
      localStorage.setItem('cookiesai_businesses', JSON.stringify(businesses))
    } catch (e) {
      console.error('Error al guardar negocios en localStorage:', e)
    }
  }, [businesses])

  // Guardar sesión en localStorage al cambiar
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('cookiesai_session', JSON.stringify(currentUser))
      } else {
        localStorage.removeItem('cookiesai_session')
      }
    } catch (e) {
      console.error('Error al guardar sesión:', e)
    }
  }, [currentUser])

  // Iniciar sesión
  const login = (email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    const cleanPass = password.trim()

    const business = businesses.find(
      (b) => b.email.toLowerCase() === cleanEmail && b.password === cleanPass
    )

    if (business) {
      const normalized = {
        ...business,
        theme: normalizeTheme(business),
      }
      setCurrentUser(normalized)
      return { success: true, business: normalized }
    }

    return {
      success: false,
      error: 'Correo electrónico o contraseña incorrectos.',
    }
  }

  // Registrar un nuevo negocio
  const registerBusiness = (businessData) => {
    const cleanEmail = businessData.email.trim().toLowerCase()
    const cleanSlug = (businessData.slug || businessData.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')

    // Validar si el correo ya existe
    const emailExists = businesses.some((b) => b.email.toLowerCase() === cleanEmail)
    if (emailExists) {
      return {
        success: false,
        error: 'Ya existe un negocio registrado con este correo electrónico.',
      }
    }

    // Validar si el slug ya existe
    const slugExists = businesses.some((b) => b.slug.toLowerCase() === cleanSlug)
    if (slugExists) {
      return {
        success: false,
        error: 'El identificador o enlace del negocio ya está en uso. Elige uno diferente.',
      }
    }

    const businessTheme = businessData.theme || normalizeTheme({
      gradient: businessData.gradient,
      gradientPreset: businessData.gradientPreset,
    })

    const newBusiness = {
      id: `biz_${Date.now()}`,
      email: cleanEmail,
      password: businessData.password,
      name: businessData.name.trim(),
      slug: cleanSlug,
      whatsapp: businessData.whatsapp.replace(/\D/g, ''),
      category: businessData.category || 'General',
      tagline: businessData.tagline?.trim() || '',
      photo: businessData.photo || '',
      theme: businessTheme,
      gradient: businessTheme.navbar,
      gradientPreset: businessTheme.preset || businessTheme.id || 'custom',
      socialLinks: businessData.socialLinks || [],
      services: businessData.services || [],
      createdAt: new Date().toISOString(),
    }

    setBusinesses((prev) => [...prev, newBusiness])
    setCurrentUser(newBusiness)

    return { success: true, business: newBusiness }
  }

  // Cerrar sesión
  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem('cookiesai_session')
    sessionStorage.removeItem('cookiesai-auth')
  }

  // Actualizar datos de un negocio específico
  const updateBusiness = (id, updatedFields) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b
        const merged = { ...b, ...updatedFields }
        if (updatedFields.theme) {
          merged.theme = normalizeTheme({ theme: updatedFields.theme })
          merged.gradient = merged.theme.navbar
        }
        return merged
      })
    )
    if (currentUser && currentUser.id === id) {
      setCurrentUser((prev) => {
        const merged = { ...prev, ...updatedFields }
        if (updatedFields.theme) {
          merged.theme = normalizeTheme({ theme: updatedFields.theme })
          merged.gradient = merged.theme.navbar
        }
        return merged
      })
    }
  }

  // Añadir una red social directamente a un negocio
  const addSocialLink = (businessId, link) => {
    const newLink = { ...link, id: Date.now() }
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== businessId) return b
        const existingLinks = b.socialLinks || []
        return { ...b, socialLinks: [...existingLinks, newLink] }
      })
    )
    if (currentUser && currentUser.id === businessId) {
      setCurrentUser((prev) => ({
        ...prev,
        socialLinks: [...(prev.socialLinks || []), newLink],
      }))
    }
  }

  // Eliminar una red social
  const removeSocialLink = (businessId, linkId) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== businessId) return b
        return {
          ...b,
          socialLinks: (b.socialLinks || []).filter((l) => l.id !== linkId),
        }
      })
    )
    if (currentUser && currentUser.id === businessId) {
      setCurrentUser((prev) => ({
        ...prev,
        socialLinks: (prev.socialLinks || []).filter((l) => l.id !== linkId),
      }))
    }
  }

  // Añadir un producto/servicio al catálogo de un negocio
  const addService = (businessId, service) => {
    const newService = {
      ...service,
      id: Date.now(),
      price: parseFloat(service.price) || 0,
    }
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== businessId) return b
        const currentServices = b.services || []
        return { ...b, services: [...currentServices, newService] }
      })
    )
    if (currentUser && currentUser.id === businessId) {
      setCurrentUser((prev) => ({
        ...prev,
        services: [...(prev.services || []), newService],
      }))
    }
  }

  // Eliminar un producto/servicio
  const removeService = (businessId, serviceId) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== businessId) return b
        return {
          ...b,
          services: (b.services || []).filter((s) => s.id !== serviceId),
        }
      })
    )
    if (currentUser && currentUser.id === businessId) {
      setCurrentUser((prev) => ({
        ...prev,
        services: (prev.services || []).filter((s) => s.id !== serviceId),
      }))
    }
  }

  // Buscar negocio por slug (para URL personalizada)
  const getBusinessBySlug = (slug) => {
    if (!slug) return null
    const clean = slug.toLowerCase().trim()
    const found = businesses.find((b) => b.slug.toLowerCase() === clean)
    if (!found) return null
    return {
      ...found,
      theme: normalizeTheme(found),
    }
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        businesses,
        login,
        registerBusiness,
        logout,
        updateBusiness,
        addSocialLink,
        removeSocialLink,
        addService,
        removeService,
        getBusinessBySlug,
        demoBusiness: DEMO_BUSINESS,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}
