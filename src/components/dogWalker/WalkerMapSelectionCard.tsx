import { Link } from 'react-router-dom'
import { Footprints } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDistanceKm } from '@/lib/dogWalkerPresence'
import { WalkerRatingBadge } from '@/components/dogWalker/WalkerRatingBadge'
import type { NearbyDogWalker } from '@/hooks/useNearbyDogWalkers'

interface WalkerMapSelectionCardProps {
  walker: NearbyDogWalker
}

export function WalkerMapSelectionCard({ walker }: WalkerMapSelectionCardProps) {
  return (
    <div className="rounded-[24px] border border-[#E3D6EC] bg-white p-4 shadow-[0_16px_32px_rgba(53,18,74,0.08)]">
      <div className="mb-3 flex items-start gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1ED] text-[#FF6F59]">
          <Footprints className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-[#35124A]">{walker.displayName}</p>
          <p className="text-sm text-[#66547A]">
            {walker.isLive ? 'Disponível agora' : 'Fora do mapa'}
            {walker.distanceKm != null ? ` · ${formatDistanceKm(walker.distanceKm)}` : ''}
          </p>
          <WalkerRatingBadge walker={walker} />
        </div>
      </div>
      <p className="mb-4 text-sm text-[#66547A]">
        {[walker.neighborhood, walker.city].filter(Boolean).join(', ')} - {walker.state}
      </p>
      <Button asChild variant="outline">
        <Link to={`/dog-walkers/${walker.userId}`}>Ver perfil</Link>
      </Button>
    </div>
  )
}
