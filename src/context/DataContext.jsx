import { createContext, useContext, useState, useEffect } from 'react'

const DataContext = createContext()

const defaultData = {
  profile: {
    name: 'AceDT',
    photo: '',
    whatsapp: '584121234567',
  },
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
      price: 25.00,
      details: 'Diseño profesional de logotipo para tu marca o negocio. Incluye 3 propuestas y 2 revisiones.',
    },
    {
      id: 2,
      name: 'Edición de Video',
      photo: '',
      price: 40.00,
      details: 'Edición profesional de video para redes sociales. Hasta 60 segundos con efectos y música.',
    },
  ],
  adminPassword: 'admin123',
}

export function DataProvider({ children }) {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('cookiesai-data')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        return defaultData
      }
    }
    return defaultData
  })

  useEffect(() => {
    localStorage.setItem('cookiesai-data', JSON.stringify(data))
  }, [data])

  const updateProfile = (profile) => {
    setData(prev => ({ ...prev, profile: { ...prev.profile, ...profile } }))
  }

  const updateSocialLinks = (socialLinks) => {
    setData(prev => ({ ...prev, socialLinks }))
  }

  const addSocialLink = (link) => {
    setData(prev => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { ...link, id: Date.now() }]
    }))
  }

  const removeSocialLink = (id) => {
    setData(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.filter(l => l.id !== id)
    }))
  }

  const updateServices = (services) => {
    setData(prev => ({ ...prev, services }))
  }

  const addService = (service) => {
    setData(prev => ({
      ...prev,
      services: [...prev.services, { ...service, id: Date.now() }]
    }))
  }

  const updateService = (id, updatedService) => {
    setData(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, ...updatedService } : s)
    }))
  }

  const removeService = (id) => {
    setData(prev => ({
      ...prev,
      services: prev.services.filter(s => s.id !== id)
    }))
  }

  const updatePassword = (password) => {
    setData(prev => ({ ...prev, adminPassword: password }))
  }

  const getWhatsAppLink = (service) => {
    const message = encodeURIComponent(
      `Hola me gustaría obtener este servicio: *${service.name}* - ${service.details} - Precio: $${service.price}`
    )
    return `https://wa.me/${data.profile.whatsapp}?text=${message}`
  }

  return (
    <DataContext.Provider value={{
      data,
      updateProfile,
      updateSocialLinks,
      addSocialLink,
      removeSocialLink,
      updateServices,
      addService,
      updateService,
      removeService,
      updatePassword,
      getWhatsAppLink,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used within DataProvider')
  return context
}
