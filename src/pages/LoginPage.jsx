import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { data } = useData()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password === data.adminPassword) {
      sessionStorage.setItem('cookiesai-auth', 'true')
      navigate('/admin')
    } else {
      setError('Contraseña incorrecta')
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-5">
      <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] border border-border-custom p-10 max-w-[400px] w-full text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-[22px] font-semibold text-text-dark mb-2">Panel de Administración</h1>
        <p className="text-sm text-text-light mb-6">
          Ingresa la contraseña para acceder
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 py-2.5 px-3.5 rounded-[10px] text-[13px] mb-4">
            {error}
          </div>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            type="password"
            className="w-full py-3 px-4 border-[1.5px] border-border-custom rounded-[10px] bg-cream text-text-dark text-[15px] outline-none transition-all duration-300 focus:border-primary focus:shadow-[0_0_0_3px_rgba(212,163,115,0.15)]"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            autoFocus
          />
          <button
            type="submit"
            className="w-full py-3 bg-primary text-white rounded-[10px] text-[15px] font-semibold cursor-pointer transition-all duration-300 hover:bg-primary-dark"
          >
            Ingresar
          </button>
        </form>
      </div>
    </div>
  )
}
