import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import ServiceCard from '../components/ServiceCard'

export default function CatalogPage() {
  const { data } = useData()
  const navigate = useNavigate()

  return (
    <div className="flex-1 max-w-[900px] w-full mx-auto px-4 pt-8 pb-10">
      <button
        className="inline-flex items-center gap-2 text-primary-dark text-sm font-medium mb-5 bg-transparent border-none py-2 transition-all duration-300 hover:text-primary cursor-pointer"
        onClick={() => navigate('/feed')}
      >
        ← Volver al perfil
      </button>

      <h1 className="text-center text-2xl font-semibold text-text-dark mb-2">Servicios y Catálogo</h1>
      <p className="text-center text-sm text-text-light mb-8">
        Explora los servicios disponibles y agenda directamente por WhatsApp
      </p>

      {data.services.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          {data.services.map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-5 text-text-light">
          <div className="text-5xl mb-4">📋</div>
          <p>No hay servicios disponibles por el momento.</p>
        </div>
      )}
    </div>
  )
}

