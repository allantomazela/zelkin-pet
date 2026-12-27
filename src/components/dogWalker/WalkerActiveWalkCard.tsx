import { Button } from '@/components/ui/button'
import { DogWalkerNearbyMap } from '@/components/dogWalker/DogWalkerNearbyMap'
import { describeWalkRequestStatus, nextWalkAdvance } from '@/lib/dogWalkerRequest'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import { useLiveWalkPresence } from '@/hooks/useLiveWalkPresence'
import type { DogWalkRequest } from '@/services/dogWalkerRequests'
import type { DogWalkRequestStatus } from '@/lib/dogWalkerRequest'

interface WalkerActiveWalkCardProps {
  request: DogWalkRequest
  busy: boolean
  onAdvance: (status: DogWalkRequestStatus) => void
}

export function WalkerActiveWalkCard({ request, busy, onAdvance }: WalkerActiveWalkCardProps) {
  const advance = nextWalkAdvance(request.status)
  const presence = useLiveWalkPresence(request.walkerId, request.id)
  const walkerPoint =
    presence != null ? { latitude: presence.latitude, longitude: presence.longitude } : null

  return (
    <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6">
      <p className="text-sm font-semibold text-[#5E2B7E]">{describeWalkRequestStatus(request.status)}</p>
      <p className="font-bold text-[#35124A]">
        {request.petName} · tutor {request.tutorName}
      </p>
      {request.tutorPhone ? (
        <p className="text-sm text-[#66547A]">Contato do tutor: {formatBrazilPhone(request.tutorPhone)}</p>
      ) : null}
      <p className="text-sm text-[#66547A]">
        O tutor acompanha sua posição aproximada até o passeio ser concluído.
      </p>
      <DogWalkerNearbyMap
        compact
        mapLabel="Mapa do passeio em andamento"
        tutorLocation={{ latitude: request.tutorLatitude, longitude: request.tutorLongitude }}
        selectedId={request.walkerId ?? undefined}
        markers={
          walkerPoint && request.walkerId
            ? [
                {
                  userId: request.walkerId,
                  name: 'Você',
                  latitude: walkerPoint.latitude,
                  longitude: walkerPoint.longitude,
                },
              ]
            : []
        }
      />
      {advance ? (
        <Button
          type="button"
          disabled={busy}
          onClick={() => onAdvance(advance.status)}
          className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
        >
          {advance.label}
        </Button>
      ) : null}
    </div>
  )
}
