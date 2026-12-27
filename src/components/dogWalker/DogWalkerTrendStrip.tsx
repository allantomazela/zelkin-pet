import { Link } from 'react-router-dom'
import { WalkerRatingBadge } from '@/components/dogWalker/WalkerRatingBadge'
import type { NearbyDogWalker } from '@/hooks/useNearbyDogWalkers'

interface DogWalkerTrendStripProps {
  walkers: NearbyDogWalker[]
  onSelect: (userId: string) => void
}

export function DogWalkerTrendStrip({ walkers, onSelect }: DogWalkerTrendStripProps) {
  if (walkers.length === 0) {
    return (
      <div className="mb-6 rounded-3xl border border-[#E3D6EC] bg-white p-4">
        <p className="text-sm font-bold text-[#35124A]">Destaques da busca</p>
        <p className="mt-1 text-xs text-[#66547A]">
          Os dog walkers entram no topo quando recebem as primeiras avaliações dos tutores.
        </p>
      </div>
    )
  }

  return (
    <div className="mb-6 space-y-3">
      <div>
        <p className="text-sm font-bold text-[#35124A]">Em alta na pesquisa</p>
        <p className="text-xs text-[#66547A]">Os mais bem avaliados pelos tutores aparecem primeiro.</p>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {walkers.map((walker, index) => (
          <button
            key={walker.userId}
            type="button"
            onClick={() => onSelect(walker.userId)}
            className="min-w-[200px] rounded-3xl border border-[#E3D6EC] bg-white p-4 text-left card-shadow"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6F59]">#{index + 1} em alta</p>
            <p className="mt-1 truncate text-sm font-bold text-[#35124A]">{walker.displayName}</p>
            <WalkerRatingBadge walker={walker} />
            <Link
              to={`/dog-walkers/${walker.userId}`}
              className="mt-2 inline-flex text-xs font-semibold text-[#5E2B7E]"
              onClick={(event) => event.stopPropagation()}
            >
              Ver perfil
            </Link>
          </button>
        ))}
      </div>
    </div>
  )
}
