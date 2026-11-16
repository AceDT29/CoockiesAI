import { useData } from '../context/DataContext'

export default function ProfileCard() {
  const { data } = useData()
  const { name, photo } = data.profile

  return (
    <div className="flex flex-col items-center pt-10 px-6 pb-6">
      <div className="w-[140px] h-[140px] rounded-full overflow-hidden border-4 border-primary-light shadow-[0_4px_16px_rgba(180,150,100,0.2)] mb-4 bg-cream flex items-center justify-center">
        {photo ? (
          <img src={photo} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-5xl text-primary-light">👤</span>
        )}
      </div>
      <h2 className="text-2xl font-semibold text-text-dark">{name}</h2>
    </div>
  )
}
