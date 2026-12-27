import { Button } from '@/components/ui/button'
import { DogWalkerNearbyMap } from '@/components/dogWalker/DogWalkerNearbyMap'
import {
  canCancelWalkRequest,
  describeWalkRequestStatus,
  isLiveWalkStatus,
} from '@/lib/dogWalkerRequest'
import { distanceKm, formatDistanceKm, isPresenceFresh, type GeoPoint } from '@/lib/dogWalkerPresence'
import { useLiveWalkPresence } from '@/hooks/useLiveWalkPresence'
import type { DogWalkRequest } from '@/services/dogWalkerRequests'

interface WalkTrackingPanelProps {
  request: DogWalkRequest
  tutorLocation: GeoPoint | null
  busy: boolean
  onCancel: () => void
  onDismiss: () => void
}

export function WalkTrackingPanel({
  request,
  tutorLocation,
  busy,
  onCancel,
  onDismiss,
}: WalkTrackingPanelProps) {
  const live = isLiveWalkStatus(request.status)
  const presence = useLiveWalkPresence(live ? request.walkerId : null, request.id)
  const walkerPoint =
    presence != null ? { latitude: presence.latitude, longitude: presence.longitude } : null
  const origin = tutorLocation ?? {
    latitude: request.tutorLatitude,
    longitude: request.tutorLongitude,
  }
  const distance =
    walkerPoint != null ? formatDistanceKm(distanceKm(origin, walkerPoint)) : null
  const stale = presence != null && !isPresenceFresh(presence.updatedAt)

  return (
    <div className="space-y-3 rounded-[24px] border border-[#E3D6EC] bg-white p-4">
      <p className="text-sm font-semibold text-[#5E2B7E]">{describeWalkRequestStatus(request.status)}</p>
      <p className="text-lg font-bold text-[#35124A]">
        {request.walkerName || 'Dog walker'} · {request.petName}
      </p>
      {live ? (
        <>
          <p className="text-sm text-[#66547A]">
            {walkerPoint
              ? `Posição aproximada do dog walker${distance ? ` · ${distance}` : ''}${
                  stale ? ' · atualização atrasada' : ''
                }.`
              : 'Aguardando a posição do dog walker no mapa.'}
          </p>
          <DogWalkerNearbyMap
            compact
            mapLabel="Mapa do passeio em andamento"
            tutorLocation={origin}
            selectedId={request.walkerId ?? undefined}
            markers={
              walkerPoint && request.walkerId
                ? [
                    {
                      userId: request.walkerId,
                      name: request.walkerName || 'Dog walker',
                      latitude: walkerPoint.latitude,
                      longitude: walkerPoint.longitude,
                    },
                  ]
                : []
            }
          />
        </>
      ) : (
        <p className="text-sm text-[#66547A]">O passeio de {request.petName} foi concluído.</p>
      )}
      {canCancelWalkRequest(request.status) ? (
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
          Cancelar pedido
        </Button>
      ) : null}
      {request.status === 'completed' ? (
        <Button type="button" disabled={busy} onClick={onDismiss} className="bg-[#35124A] font-bold text-white">
          Pedir outro passeio
        </Button>
      ) : null}
    </div>
  )
}
