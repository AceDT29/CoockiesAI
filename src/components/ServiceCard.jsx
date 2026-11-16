import { useData } from '../context/DataContext'

export default function ServiceCard({ service }) {
  const { getWhatsAppLink } = useData()

  const handleSchedule = () => {
    window.open(getWhatsAppLink(service), '_blank')
  }

  return (
    <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] border border-border-custom overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(180,150,100,0.2)]">
      <div className="w-full h-[200px] overflow-hidden bg-gradient-to-br from-cream to-primary-light flex items-center justify-center">
        {service.photo ? (
          <img
            src={service.photo}
            alt={service.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-5xl text-primary">🍪</span>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold text-text-dark mb-2">{service.name}</h3>
        <p className="text-[22px] font-bold text-primary-dark mb-3">
          ${service.price.toFixed(2)}
          <span className="text-sm font-normal text-text-light"> USD</span>
        </p>
        <p className="text-sm text-text-medium leading-relaxed mb-5 line-clamp-3">{service.details}</p>
        <button
          className="w-full py-3 bg-whatsapp text-white rounded-[10px] text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-whatsapp-hover hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(37,211,102,0.3)] cursor-pointer"
          onClick={handleSchedule}
        >
          <span className="text-lg">💬</span>
          Agendar servicio
        </button>
      </div>
    </div>
  )
}
