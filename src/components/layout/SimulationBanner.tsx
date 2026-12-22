import { Link } from 'react-router-dom'
import { useData } from '@/context/DataContext'

export function SimulationBanner() {
  const { currentUser } = useData()

  return (
    <div className="bg-[#35124A] text-white text-xs py-1.5 px-4">
      <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <span>
          {currentUser.id
            ? `Conectado como ${currentUser.name}`
            : 'Entre para reservar, cadastrar pets e anunciar.'}
        </span>
        {!currentUser.id ? (
          <Link to="/login" className="underline font-semibold">
            Entrar ou criar conta
          </Link>
        ) : null}
      </div>
    </div>
  )
}
