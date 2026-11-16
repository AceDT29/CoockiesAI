import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'

const SOCIAL_OPTIONS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'github', label: 'GitHub' },
  { value: 'twitch', label: 'Twitch' },
  { value: 'discord', label: 'Discord' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'snapchat', label: 'Snapchat' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'reddit', label: 'Reddit' },
  { value: 'spotify', label: 'Spotify' },
  { value: 'website', label: 'Sitio Web' },
]

const inputClass = "w-full py-2.5 px-3.5 border-[1.5px] border-border-custom rounded-[10px] bg-cream text-text-dark transition-all duration-300 outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)] text-sm"
const btnPrimary = "py-2.5 px-5 rounded-[10px] text-sm font-medium transition-all duration-300 inline-flex items-center gap-1.5 bg-primary text-white hover:bg-primary-dark cursor-pointer"
const btnSecondary = "py-2.5 px-5 rounded-[10px] text-sm font-medium transition-all duration-300 inline-flex items-center gap-1.5 bg-cream text-text-dark border-[1.5px] border-border-custom hover:bg-primary-light cursor-pointer"
const btnDanger = "py-2.5 px-5 rounded-[10px] text-sm font-medium transition-all duration-300 inline-flex items-center gap-1.5 bg-red-100 text-red-600 hover:bg-red-200 cursor-pointer"
const sectionClass = "bg-card rounded-2xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] border border-border-custom p-6 mb-6"
const sectionTitleClass = "text-lg font-semibold text-text-dark mb-5 pb-3 border-b-2 border-cream flex items-center gap-2"
const labelClass = "block text-[13px] font-medium text-text-medium mb-1.5"
const fieldClass = "mb-4"

export default function AdminPage() {
  const navigate = useNavigate()
  const {
    data,
    updateProfile,
    addSocialLink,
    removeSocialLink,
    updateSocialLinks,
    addService,
    updateService,
    removeService,
    updatePassword,
  } = useData()

  const [toast, setToast] = useState('')
  const [profile, setProfile] = useState(data.profile)
  const [socialLinks, setSocialLinks] = useState(data.socialLinks)
  const [services, setServices] = useState(data.services)
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    const auth = sessionStorage.getItem('cookiesai-auth')
    if (auth !== 'true') {
      navigate('/login')
    }
  }, [navigate])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  // --- Profile ---
  const handleSaveProfile = () => {
    updateProfile(profile)
    showToast('✅ Perfil actualizado')
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setProfile(prev => ({ ...prev, photo: ev.target.result }))
    }
    reader.readAsDataURL(file)
  }

  // --- Social Links ---
  const handleAddSocialLink = () => {
    const newLink = { id: Date.now(), name: 'Instagram', url: '', icon: 'instagram' }
    setSocialLinks(prev => [...prev, newLink])
  }

  const handleSocialChange = (id, field, value) => {
    setSocialLinks(prev =>
      prev.map(l => {
        if (l.id !== id) return l
        if (field === 'icon') {
          const option = SOCIAL_OPTIONS.find(o => o.value === value)
          return { ...l, icon: value, name: option?.label || value }
        }
        return { ...l, [field]: value }
      })
    )
  }

  const handleRemoveSocialLink = (id) => {
    setSocialLinks(prev => prev.filter(l => l.id !== id))
  }

  const handleSaveSocials = () => {
    updateSocialLinks(socialLinks)
    showToast('✅ Redes actualizadas')
  }

  // --- Services ---
  const handleAddService = () => {
    const newService = {
      id: Date.now(),
      name: '',
      photo: '',
      price: 0,
      details: '',
    }
    setServices(prev => [...prev, newService])
  }

  const handleServiceChange = (id, field, value) => {
    setServices(prev =>
      prev.map(s => s.id === id ? { ...s, [field]: value } : s)
    )
  }

  const handleServicePhotoUpload = (id, e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      handleServiceChange(id, 'photo', ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveService = (id) => {
    setServices(prev => prev.filter(s => s.id !== id))
  }

  const handleSaveServices = () => {
    const processed = services.map(s => ({
      ...s,
      price: parseFloat(s.price) || 0,
    }))
    processed.forEach(s => {
      updateService(s.id, s)
    })
    data.services.forEach(existing => {
      if (!processed.find(s => s.id === existing.id)) {
        removeService(existing.id)
      }
    })
    processed.forEach(s => {
      if (!data.services.find(existing => existing.id === s.id)) {
        addService(s)
      }
    })
    showToast('✅ Servicios actualizados')
  }

  // --- Password ---
  const handleChangePassword = () => {
    if (newPassword.length < 4) {
      showToast('⚠️ La contraseña debe tener al menos 4 caracteres')
      return
    }
    updatePassword(newPassword)
    setNewPassword('')
    showToast('✅ Contraseña actualizada')
  }

  // --- Logout ---
  const handleLogout = () => {
    sessionStorage.removeItem('cookiesai-auth')
    navigate('/login')
  }

  return (
    <div className="flex-1 max-w-[700px] w-full mx-auto px-4 pt-8 pb-10">
      {/* Top bar */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-semibold text-text-dark flex items-center gap-2.5">⚙️ Panel de Administración</h1>
        <button
          className="py-2.5 px-5 rounded-[10px] text-sm font-medium transition-all duration-300 inline-flex items-center gap-1.5 bg-red-100 text-red-600 border border-red-200 hover:bg-red-200 cursor-pointer"
          onClick={handleLogout}
        >
          🚪 Cerrar sesión
        </button>
      </div>

      {/* Perfil */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>👤 Perfil</h2>

        <div className={fieldClass}>
          <label className={labelClass}>Nombre</label>
          <input
            className={inputClass}
            value={profile.name}
            onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div className={fieldClass}>
          <label className={labelClass}>Número de WhatsApp (con código de país, sin +)</label>
          <input
            className={inputClass}
            value={profile.whatsapp}
            onChange={e => setProfile(prev => ({ ...prev, whatsapp: e.target.value }))}
            placeholder="584121234567"
          />
        </div>

        <div className={fieldClass}>
          <label className={labelClass}>Foto de perfil</label>
          <input
            type="file"
            accept="image/*"
            className={inputClass}
            onChange={handlePhotoUpload}
          />
          {profile.photo && (
            <img src={profile.photo} alt="Preview" className="w-full max-h-[150px] object-cover rounded-[10px] mt-2 border border-border-custom" />
          )}
        </div>

        <button className={btnPrimary} onClick={handleSaveProfile}>
          💾 Guardar perfil
        </button>
      </div>

      {/* Redes sociales */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>🔗 Redes Sociales</h2>

        {socialLinks.map(link => (
          <div key={link.id} className="flex gap-2 items-end mb-3 p-4 bg-cream rounded-[10px] flex-wrap max-sm:flex-col max-sm:items-stretch">
            <div className="flex-1 min-w-[120px] max-sm:min-w-full">
              <label className={labelClass}>Red</label>
              <select
                className={`${inputClass} cursor-pointer`}
                value={link.icon}
                onChange={e => handleSocialChange(link.id, 'icon', e.target.value)}
              >
                {SOCIAL_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[120px] max-sm:min-w-full">
              <label className={labelClass}>Nombre</label>
              <input
                className={inputClass}
                value={link.name}
                onChange={e => handleSocialChange(link.id, 'name', e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-[120px] max-sm:min-w-full">
              <label className={labelClass}>URL</label>
              <input
                className={inputClass}
                value={link.url}
                onChange={e => handleSocialChange(link.id, 'url', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <button
              className="p-2.5 bg-red-100 text-red-600 rounded-[10px] text-base transition-all duration-300 hover:bg-red-200 cursor-pointer shrink-0 self-end"
              onClick={() => handleRemoveSocialLink(link.id)}
            >
              🗑️
            </button>
          </div>
        ))}

        <div className="flex gap-2 flex-wrap">
          <button className={btnSecondary} onClick={handleAddSocialLink}>
            ➕ Agregar red
          </button>
          <button className={btnPrimary} onClick={handleSaveSocials}>
            💾 Guardar redes
          </button>
        </div>
      </div>

      {/* Servicios */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>📋 Servicios y Catálogo</h2>

        {services.map((service, idx) => (
          <div key={service.id} className="p-5 bg-cream rounded-[10px] mb-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-base font-semibold text-text-dark">
                Servicio #{idx + 1}: {service.name || '(Sin nombre)'}
              </span>
              <button className={btnDanger} onClick={() => handleRemoveService(service.id)}>
                🗑️ Eliminar
              </button>
            </div>

            <div className={fieldClass}>
              <label className={labelClass}>Nombre del servicio</label>
              <input
                className={inputClass}
                value={service.name}
                onChange={e => handleServiceChange(service.id, 'name', e.target.value)}
                placeholder="Ej: Diseño de Logo"
              />
            </div>

            <div className={fieldClass}>
              <label className={labelClass}>Precio (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputClass}
                value={service.price}
                onChange={e => handleServiceChange(service.id, 'price', e.target.value)}
              />
            </div>

            <div className={fieldClass}>
              <label className={labelClass}>Detalles</label>
              <textarea
                className={`${inputClass} resize-y min-h-[80px]`}
                value={service.details}
                onChange={e => handleServiceChange(service.id, 'details', e.target.value)}
                placeholder="Describe el servicio..."
              />
            </div>

            <div className={fieldClass}>
              <label className={labelClass}>Foto del servicio</label>
              <input
                type="file"
                accept="image/*"
                className={inputClass}
                onChange={e => handleServicePhotoUpload(service.id, e)}
              />
              {service.photo && (
                <img src={service.photo} alt="Preview" className="w-full max-h-[150px] object-cover rounded-[10px] mt-2 border border-border-custom" />
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 flex-wrap">
          <button className={btnSecondary} onClick={handleAddService}>
            ➕ Agregar servicio
          </button>
          <button className={btnPrimary} onClick={handleSaveServices}>
            💾 Guardar servicios
          </button>
        </div>
      </div>

      {/* Cambiar contraseña */}
      <div className={sectionClass}>
        <h2 className={sectionTitleClass}>🔑 Cambiar Contraseña</h2>

        <div className={fieldClass}>
          <label className={labelClass}>Nueva contraseña</label>
          <input
            type="password"
            className={inputClass}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Mínimo 4 caracteres"
          />
        </div>

        <button className={btnPrimary} onClick={handleChangePassword}>
          🔑 Cambiar contraseña
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-whatsapp text-white py-3 px-6 rounded-[10px] shadow-[0_8px_30px_rgba(180,150,100,0.2)] text-sm font-medium z-[1000] animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  )
}

