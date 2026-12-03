import { Trash2 } from 'lucide-react'

export default function ServiceCard({ service, whatsapp, onDelete, theme }) {
  const whatsappNumber = String(whatsapp || '').replace(/\D/g, '')

  const handleSchedule = () => {
    if (!whatsappNumber) return

    const message = encodeURIComponent(
      `Hola me gustaría ordenar/solicitar: *${service.name}* - ${service.details} - Precio: $${service.price}`
    )
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank')
  }

  const cardStyle = theme
    ? {
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor || '#e8ddd0',
        color: theme.textColor,
      }
    : undefined

  return (
    <div
      style={cardStyle}
      className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-border-custom overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between relative group"
    >
      {/* Botón de eliminar si es dueño */}
      {onDelete && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`¿Seguro que deseas eliminar "${service.name}" del catálogo?`)) {
              onDelete(service.id)
            }
          }}
          className="absolute top-2.5 right-2.5 p-2 bg-white/90 hover:bg-red-50 text-red-600 rounded-xl shadow-md border border-red-200 transition-all z-10 cursor-pointer"
          title="Eliminar producto"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      <div>
        <div
          className="w-full h-[180px] overflow-hidden flex items-center justify-center border-b"
          style={{
            background: theme?.navbar || 'linear-gradient(135deg, #fef9f0 0%, #e8cdb0 100%)',
            borderColor: theme?.borderColor || '#e8ddd0',
          }}
        >
          {service.photo ? (
            <img
              src={service.photo}
              alt={service.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-5xl text-white select-none drop-shadow-md">🍪</span>
          )}
        </div>
        <div className="p-5">
          {/* Título del producto con la fuente de marca */}
          <h3
            className="text-lg font-bold mb-1 leading-snug"
            style={{
              fontFamily: theme?.fontHeading,
              color: theme?.textColor,
            }}
          >
            {service.name}
          </h3>

          {/* Precio con la tipografía de marca */}
          <p
            className="text-[22px] font-extrabold mb-2"
            style={{
              fontFamily: theme?.fontHeading,
              color: theme?.accent || '#b8885a',
            }}
          >
            ${Number(service.price).toFixed(2)}
            <span className="text-xs font-normal opacity-70"> USD</span>
          </p>

          {/* Detalles y descripción del producto con la tipografía de marca */}
          <p
            className="text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3"
            style={{
              fontFamily: theme?.fontHeading,
              color: theme?.textLight || '#5a4a3a',
            }}
          >
            {service.details}
          </p>
        </div>
      </div>

      <div className="p-5 pt-0">
        <button
          type="button"
          disabled={!whatsappNumber}
          className="w-full py-3 bg-whatsapp text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-whatsapp-hover hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(37,211,102,0.3)] cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          onClick={handleSchedule}
        >
          <span className="text-base">💬</span>
          <span>{whatsappNumber ? 'Pedir por WhatsApp' : 'WhatsApp no disponible'}</span>
        </button>
      </div>
    </div>
  )
}
