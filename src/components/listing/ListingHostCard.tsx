import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { User } from '@/types'

interface ListingHostCardProps {
  host: User
  onOpenProfile: () => void
}

export function ListingHostCard({ host, onOpenProfile }: ListingHostCardProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <img
          src={host.avatar}
          alt={host.name}
          className="w-16 h-16 rounded-full object-cover ring-4 ring-[#FF6F59]/20"
        />
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-extrabold text-gray-900">{host.name}</h3>
            {host.isHostVerified ? (
              <Badge className="bg-[#EBDDFA] text-[#35124A] text-[10px] font-bold border-none">
                Identidade Verificada
              </Badge>
            ) : null}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Anfitrião Pet desde {host.joinedDate}
            {host.reviewsCount && host.reviewsCount > 0
              ? ` • ⭐ ${host.rating ?? 0} (${host.reviewsCount} avaliações)`
              : ' • Ainda sem avaliações'}
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        onClick={onOpenProfile}
        className="rounded-2xl border-gray-200 text-xs font-bold text-gray-700 hover:bg-[#EBDDFA] hover:text-[#35124A]"
      >
        Ver perfil completo do host
      </Button>
    </div>
  )
}
