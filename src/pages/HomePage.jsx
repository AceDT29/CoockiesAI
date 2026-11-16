import { useNavigate } from 'react-router-dom'
import ProfileCard from '../components/ProfileCard'
import SocialLinks from '../components/SocialLinks'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="flex-1 flex flex-col items-center pb-10">
      <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(180,150,100,0.12)] max-w-[440px] w-[calc(100%-32px)] mt-8 mx-auto border border-border-custom overflow-hidden">
        <ProfileCard />
        <SocialLinks />
        <button
          className="block w-[calc(100%-48px)] max-w-[380px] mx-auto mb-6 py-3.5 bg-card border-2 border-border-custom rounded-2xl text-[15px] font-medium text-text-dark transition-all duration-300 text-center cursor-pointer hover:bg-primary hover:text-white hover:border-primary hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(180,150,100,0.2)]"
          onClick={() => navigate('/catalogo')}
        >
          Ver servicios y catálogo
        </button>
      </div>
    </div>
  )
}

